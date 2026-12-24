import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { BlobServiceClient } from '@azure/storage-blob';
import { ClientAssertionCredential } from '@azure/identity';
import { getVercelOidcToken } from '@vercel/oidc';
import { randomUUID } from 'crypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function getUserId(request: NextRequest): Promise<string | null> {
  const authorization = request.headers.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!token || !url || !anon) return null;
  const client = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.getUser(token);
  return error ? null : data.user?.id || null;
}

function getContainer() {
  const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME;
  const tenantId = process.env.AZURE_TENANT_ID;
  const clientId = process.env.AZURE_CLIENT_ID;
  if (!account || !containerName || !tenantId || !clientId) throw new Error('Azure Storage is not configured.');
  const credential = new ClientAssertionCredential(tenantId, clientId, async () => {
    const token = await getVercelOidcToken({ audience: 'api://AzureADTokenExchange' });
    if (!token) throw new Error('Azure identity federation is unavailable.');
    return token;
  });
  return new BlobServiceClient(`https://${account}.blob.core.windows.net`, credential).getContainerClient(containerName);
}

function recordPath(userId: string, id: string) { return `${userId}/patients/${id}.json`; }

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
    const container = getContainer();
    const patients: any[] = [];
    for await (const blob of container.listBlobsFlat({ prefix: `${userId}/patients/` })) {
      if (!blob.name.endsWith('.json')) continue;
      const data = await container.getBlobClient(blob.name).downloadToBuffer();
      try { patients.push(JSON.parse(data.toString('utf8'))); }
      catch { console.error('Skipping unreadable DENTWIN patient record', blob.name); }
    }
    patients.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    return NextResponse.json({ patients }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Azure patient list failed', error);
    return NextResponse.json({ error: 'Could not load patient records from Azure.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
    const body = await request.json();
    if (!body || typeof body !== 'object' || !String(body.study_id || '').trim()) return NextResponse.json({ error: 'Study ID is required.' }, { status: 400 });
    const id = typeof body.id === 'string' && body.id ? body.id : randomUUID();
    if (!/^[a-zA-Z0-9-]{1,80}$/.test(id)) return NextResponse.json({ error: 'Invalid patient record ID.' }, { status: 400 });
    const now = new Date().toISOString();
    const path = recordPath(userId, id);
    const container = getContainer();
    const existingBlob = container.getBlockBlobClient(path);
    let createdAt = now;
    if (await existingBlob.exists()) {
      try {
        const prior = await existingBlob.downloadToBuffer();
        createdAt = JSON.parse(prior.toString('utf8')).created_at || now;
      } catch { /* retain safe default */ }
    }
    const patient = { ...body, id, user_id: userId, created_at: createdAt, updated_at: now };
    const bytes = Buffer.from(JSON.stringify(patient), 'utf8');
    await existingBlob.uploadData(bytes, { blobHTTPHeaders: { blobContentType: 'application/json; charset=utf-8' } });
    return NextResponse.json({ patient }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Azure patient save failed', error);
    return NextResponse.json({ error: 'Could not save the patient record to Azure.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
    const body = await request.json();
    const id = String(body?.id || '');
    if (!/^[a-zA-Z0-9-]{1,80}$/.test(id)) return NextResponse.json({ error: 'Invalid patient record ID.' }, { status: 400 });
    await getContainer().getBlobClient(recordPath(userId, id)).deleteIfExists();
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('Azure patient deletion failed', error);
    return NextResponse.json({ error: 'Could not delete the patient record from Azure.' }, { status: 500 });
  }
}

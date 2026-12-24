import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { BlobServiceClient } from '@azure/storage-blob';
import { ClientAssertionCredential } from '@azure/identity';
import { getVercelOidcToken } from '@vercel/oidc';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const allowedSlots = new Set(['profile_photo','front','right_molar','left_molar','upper','lower','closeup','iopa_photo','opg_photo']);
const maxUploadBytes = 15 * 1024 * 1024;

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
  if (!account || !containerName || !tenantId || !clientId) throw new Error('Azure Storage is not configured for this Preview deployment.');
  const credential = new ClientAssertionCredential(tenantId, clientId, async () => {
    const token = await getVercelOidcToken({ audience: 'api://AzureADTokenExchange' });
    if (!token) throw new Error('Vercel did not provide an OIDC token. Check Secure Backend Access OIDC Federation.');
    return token;
  });
  const service = new BlobServiceClient(`https://${account}.blob.core.windows.net`, credential);
  return service.getContainerClient(containerName);
}

function safeSegment(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
    const form = await request.formData();
    const file = form.get('file');
    const studyId = String(form.get('studyId') || '');
    const slot = String(form.get('slot') || '');
    if (!file || typeof file === 'string' || typeof (file as File).arrayBuffer !== 'function') return NextResponse.json({ error: 'The selected photo file was not received. Please choose it again.' }, { status: 400 });
    if (!studyId.trim()) return NextResponse.json({ error: 'Study ID is missing. Please enter the Study ID before uploading.' }, { status: 400 });
    if (!allowedSlots.has(slot)) return NextResponse.json({ error: `Unsupported photo field: ${slot || '(empty)'}. Please refresh DENTWIN and try again.` }, { status: 400 });
    if (!file.type.startsWith('image/')) return NextResponse.json({ error: 'Only image files can be uploaded.' }, { status: 415 });
    if (file.size <= 0 || file.size > maxUploadBytes) return NextResponse.json({ error: 'Photo must be smaller than 15 MB.' }, { status: 413 });
    const name = safeSegment(file.name || 'photo');
    const path = `${userId}/${safeSegment(studyId)}/${slot}-${Date.now()}-${name}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const container = getContainer();
    await container.getBlockBlobClient(path).uploadData(bytes, {
      blobHTTPHeaders: { blobContentType: file.type }
    });
    return NextResponse.json({ path });
  } catch (error) {
    console.error('Azure photo upload failed', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Photo upload failed.' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
    const path = request.nextUrl.searchParams.get('path') || '';
    if (!path.startsWith(userId + '/') || path.includes('..')) return NextResponse.json({ error: 'Photo not found.' }, { status: 404 });
    const blob = getContainer().getBlobClient(path);
    const downloaded = await blob.downloadToBuffer();
    const properties = await blob.getProperties();
    return new NextResponse(new Uint8Array(downloaded), {
      headers: {
        'Content-Type': properties.contentType || 'application/octet-stream',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch (error) {
    console.error('Azure photo download failed', error);
    return NextResponse.json({ error: 'Could not retrieve this photo from Azure Storage.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getUserId(request);
    if (!userId) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
    const body = await request.json();
    const paths = Array.isArray(body?.paths) ? body.paths : [];
    if (paths.some((path: unknown) => typeof path !== 'string' || !path.startsWith(userId + '/') || path.includes('..'))) {
      return NextResponse.json({ error: 'Invalid photo path.' }, { status: 400 });
    }
    const container = getContainer();
    await Promise.all(paths.map((path: string) => container.getBlobClient(path).deleteIfExists()));
    return NextResponse.json({ deleted: paths.length });
  } catch (error) {
    console.error('Azure photo deletion failed', error);
    return NextResponse.json({ error: 'Could not delete photos from Azure Storage.' }, { status: 500 });
  }
}

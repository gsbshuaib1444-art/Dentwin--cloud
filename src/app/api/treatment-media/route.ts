import { NextRequest, NextResponse } from 'next/server';
import { BlobServiceClient } from '@azure/storage-blob';
import { ClientAssertionCredential } from '@azure/identity';
import { getVercelOidcToken } from '@vercel/oidc';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const allowedFiles = new Set([
  'ART.png',
  'Composite restoration .png',
  'Dietary Counseling.png',
  'Extraction.png',
  'Fluoride Varnish.png',
  'GIC.png',
  'Habit counseling.png',
  'Oral Prophylaxis.png',
  'Pit n Fissure sealant.png',
  'Preventive Advice.png',
  'Preventive Resin Restoration.png',
  'Pulpectomy.png',
  'Pulpectomy Video.MP4',
  'Pulpotomy.png',
  'Space Maintainer.png',
  'Stainless steel Crown.png'
]);

function getMediaContainer() {
  const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const containerName = process.env.AZURE_TREATMENT_MEDIA_CONTAINER_NAME;
  const tenantId = process.env.AZURE_TENANT_ID;
  const clientId = process.env.AZURE_CLIENT_ID;
  if (!account || !containerName || !tenantId || !clientId) {
    throw new Error('Azure treatment media is not configured for this Preview deployment.');
  }
  const credential = new ClientAssertionCredential(tenantId, clientId, async () => {
    const token = await getVercelOidcToken({ audience: 'api://AzureADTokenExchange' });
    if (!token) throw new Error('Vercel did not provide an OIDC token. Check Azure OIDC federation.');
    return token;
  });
  const service = new BlobServiceClient(`https://${account}.blob.core.windows.net`, credential);
  return service.getContainerClient(containerName);
}

export async function GET(request: NextRequest) {
  const file = request.nextUrl.searchParams.get('file') || '';
  if (!allowedFiles.has(file)) {
    return NextResponse.json({ error: 'Treatment media not found.' }, { status: 404 });
  }
  try {
    const blob = getMediaContainer().getBlobClient(file);
    const [data, properties] = await Promise.all([blob.downloadToBuffer(), blob.getProperties()]);
    const contentType = file.toLowerCase().endsWith('.mp4') ? 'video/mp4' : (properties.contentType || 'image/png');
    return new NextResponse(new Uint8Array(data), {
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(data.byteLength),
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch (error) {
    console.error('Azure treatment media retrieval failed', file, error);
    return NextResponse.json({ error: 'Could not retrieve treatment media from Azure Storage.' }, { status: 502 });
  }
}

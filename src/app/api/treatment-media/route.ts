import { NextRequest, NextResponse } from 'next/server';
import { Readable } from 'node:stream';
import { BlobServiceClient } from '@azure/storage-blob';
import { ClientAssertionCredential } from '@azure/identity';
import { getVercelOidcToken } from '@vercel/oidc';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const allowedFiles = new Set([
  'ART.png', 'Composite restoration .png', 'Dietary Counseling.png', 'Extraction.png',
  'Fluoride Varnish.png', 'GIC.png', 'Habit counseling.png', 'Oral Prophylaxis.png',
  'Pit n Fissure sealant.png', 'Preventive Advice.png', 'Preventive Resin Restoration.png',
  'Pulpectomy.png', 'Pulpectomy Video.MP4', 'Pulpotomy.png', 'Space Maintainer.png',
  'Stainless steel Crown.png'
]);

type MediaContainer = ReturnType<BlobServiceClient['getContainerClient']>;
let cachedContainer: MediaContainer | null = null;

function getMediaContainer(): MediaContainer {
  if (cachedContainer) return cachedContainer;
  const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const containerName = process.env.AZURE_TREATMENT_MEDIA_CONTAINER_NAME;
  const tenantId = process.env.AZURE_TENANT_ID;
  const clientId = process.env.AZURE_CLIENT_ID;
  if (!account || !containerName || !tenantId || !clientId) throw new Error('Azure treatment media is not configured.');
  const credential = new ClientAssertionCredential(tenantId, clientId, async () => {
    const token = await getVercelOidcToken({ audience: 'api://AzureADTokenExchange' });
    if (!token) throw new Error('Vercel did not provide an OIDC token. Check Azure OIDC federation.');
    return token;
  });
  cachedContainer = new BlobServiceClient(`https://${account}.blob.core.windows.net`, credential).getContainerClient(containerName);
  return cachedContainer;
}

function parseRange(value: string | null, size: number) {
  if (!value) return null;
  const match = /^bytes=(\\d*)-(\\d*)$/.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return null;
  let start: number;
  let end: number;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix); end = size - 1;
  } else {
    start = Number(match[1]); end = match[2] ? Number(match[2]) : size - 1;
  }
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) return null;
  return { start, end: Math.min(end, size - 1) };
}

async function serve(request: NextRequest, headOnly = false) {
  const file = request.nextUrl.searchParams.get('file') || '';
  if (!allowedFiles.has(file)) return NextResponse.json({ error: 'Treatment media not found.' }, { status: 404 });
  try {
    const blob = getMediaContainer().getBlobClient(file);
    const rangeHeader = request.headers.get('range');
    const commonHeaders = {
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff'
    };

    // HEAD and byte-range requests need the total object length. Full image GETs
    // can use metadata from the download response and avoid a separate Azure call.
    if (headOnly || rangeHeader) {
      const properties = await blob.getProperties();
      const size = properties.contentLength ?? 0;
      const contentType = file.toLowerCase().endsWith('.mp4') ? 'video/mp4' : (properties.contentType || 'image/png');
      const range = parseRange(rangeHeader, size);
      if (rangeHeader && !range) return new NextResponse(null, { status: 416, headers: { ...commonHeaders, 'Content-Range': `bytes */${size}` } });
      if (headOnly) return new NextResponse(null, { status: 200, headers: { ...commonHeaders, 'Content-Type': contentType, 'Content-Length': String(size) } });
      const result = await blob.download(range!.start, range!.end - range!.start + 1);
      if (!result.readableStreamBody) throw new Error('Azure returned an empty media stream.');
      const body = Readable.toWeb(result.readableStreamBody as Readable) as ReadableStream<Uint8Array>;
      const length = range!.end - range!.start + 1;
      const headers = new Headers({ ...commonHeaders, 'Content-Type': contentType, 'Content-Length': String(length), 'Content-Range': `bytes ${range!.start}-${range!.end}/${size}` });
      return new NextResponse(body, { status: 206, headers });
    }

    const result = await blob.download();
    if (!result.readableStreamBody) throw new Error('Azure returned an empty media stream.');
    const body = Readable.toWeb(result.readableStreamBody as Readable) as ReadableStream<Uint8Array>;
    const headers = new Headers({ ...commonHeaders, 'Content-Type': file.toLowerCase().endsWith('.mp4') ? 'video/mp4' : (result.contentType || 'image/png') });
    if (result.contentLength != null) headers.set('Content-Length', String(result.contentLength));
    return new NextResponse(body, { status: 200, headers });
  } catch (error) {
    console.error('Azure treatment media retrieval failed', file, error);
    return NextResponse.json({ error: 'Could not retrieve treatment media from Azure Storage.' }, { status: 502 });
  }
}

export async function GET(request: NextRequest) { return serve(request); }
export async function HEAD(request: NextRequest) { return serve(request, true); }

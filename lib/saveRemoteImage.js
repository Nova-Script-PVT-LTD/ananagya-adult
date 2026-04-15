import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import axios from 'axios';
import { normalizeHttpUrl } from '@/lib/httpUrl';

const MAX_BYTES = 6 * 1024 * 1024;

const EXT_FROM_MIME = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

async function fetchImageWithRedirectGuard(startUrl) {
  let next = normalizeHttpUrl(startUrl);
  for (let hop = 0; hop < 6; hop += 1) {
    const res = await axios.get(next, {
      responseType: 'arraybuffer',
      timeout: 45000,
      maxRedirects: 0,
      validateStatus: (s) => s >= 200 && s < 400,
      headers: {
        Accept: 'image/*,*/*;q=0.8',
        'User-Agent': 'Mozilla/5.0 (compatible; AnangayaBot/1.0)',
      },
    });

    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      const loc = String(res.headers.location).trim();
      const resolved = new URL(loc, next).href;
      next = normalizeHttpUrl(resolved);
      continue;
    }

    if (res.status < 200 || res.status >= 300) {
      throw new Error(`Image request failed (${res.status})`);
    }

    return res;
  }
  throw new Error('Too many redirects');
}

/**
 * Downloads a remote image, saves under public/uploads/{subfolder}.
 * Returns public path e.g. /uploads/scraped/abc.jpg
 */
export async function saveRemoteImageToUploads(imageUrl, subfolder = 'scraped') {
  const res = await fetchImageWithRedirectGuard(imageUrl);

  const ct = String(res.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!ct.startsWith('image/')) {
    throw new Error('URL did not return an image');
  }
  const buf = Buffer.from(res.data);
  if (buf.length > MAX_BYTES) throw new Error('Image too large');
  if (buf.length < 64) throw new Error('Image too small');

  const ext = EXT_FROM_MIME[ct] || 'jpg';
  const filename = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', subfolder);
  await mkdir(dir, { recursive: true });
  const full = path.join(dir, filename);
  await writeFile(full, buf);

  return `/uploads/${subfolder}/${filename}`;
}

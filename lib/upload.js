import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

// Saves a base64 data URL to /public/uploads and returns the public path
export async function saveImage(base64DataUrl, subfolder = 'general') {
  const matches = base64DataUrl.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!matches) throw new Error('Invalid image data');

  const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
  const buffer = Buffer.from(matches[2], 'base64');
  const filename = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', subfolder);

  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);

  return `/uploads/${subfolder}/${filename}`;
}

export async function deleteImage(publicPath) {
  try {
    const { unlink } = await import('fs/promises');
    const filePath = path.join(process.cwd(), 'public', publicPath);
    await unlink(filePath);
  } catch {}
}

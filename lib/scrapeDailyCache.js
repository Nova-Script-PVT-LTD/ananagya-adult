import { mkdir, readdir, readFile, writeFile, unlink } from 'fs/promises';
import path from 'path';
import { slugifyCountry } from '@/lib/countrySlug';

const META_FILE = '.scrape-meta.json';

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function countryScrapeDir(slug) {
  return path.join(process.cwd(), 'public', 'uploads', 'scraped', slug);
}

async function readMeta(dir) {
  try {
    const raw = await readFile(path.join(dir, META_FILE), 'utf8');
    const j = JSON.parse(raw);
    return typeof j?.day === 'string' ? j : null;
  } catch {
    return null;
  }
}

async function writeMeta(dir, day) {
  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, META_FILE),
    JSON.stringify({ day, updatedAt: new Date().toISOString() }),
    'utf8'
  );
}

export async function clearScrapedImageFiles(countrySlug) {
  const dir = countryScrapeDir(countrySlug);
  let names;
  try {
    names = await readdir(dir);
  } catch {
    return;
  }
  for (const name of names) {
    if (/\.(jpe?g|png|webp|gif)$/i.test(name)) {
      await unlink(path.join(dir, name)).catch(() => {});
    }
  }
}

/**
 * List public URLs for today’s cached scrape for this country, or null if stale / empty.
 */
export async function getCachedScrapedPathsForToday(countryName) {
  const slug = slugifyCountry(countryName);
  const dir = countryScrapeDir(slug);
  const today = getTodayKey();
  const meta = await readMeta(dir);
  if (!meta || meta.day !== today) return null;

  let names;
  try {
    names = await readdir(dir);
  } catch {
    return null;
  }

  const urls = [];
  for (const name of names) {
    if (!/\.(jpe?g|png|webp|gif)$/i.test(name)) continue;
    urls.push(`/uploads/scraped/${slug}/${name}`);
  }
  urls.sort();
  return urls.length > 0 ? urls : null;
}

export async function markScrapeDoneForToday(countrySlug) {
  await writeMeta(countryScrapeDir(countrySlug), getTodayKey());
}

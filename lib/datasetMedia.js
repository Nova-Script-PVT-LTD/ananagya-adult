import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { FEED_DATASET_IMAGES } from '../config/feedDatasetImages.js';

const DATASET_PUBLIC = path.join(process.cwd(), 'public', 'uploads', 'dataset');

/** Map region.country (display name) → folder under `public/uploads/dataset` */
const COUNTRY_TO_FOLDER = {
  'united states': 'USA',
  usa: 'USA',
  america: 'USA',
  'united kingdom': 'UK',
  uk: 'UK',
  england: 'UK',
  brazil: 'Brazil',
  france: 'France',
  germany: 'Germany',
  india: 'India',
  japan: 'Japan',
};

function normalizeCountryKey(s) {
  return String(s || '')
    .toLowerCase()
    .trim()
    .replace(/\./g, '')
    .replace(/the /g, '');
}

export function resolveDatasetCountryFolder(countryName) {
  const n = normalizeCountryKey(countryName);
  if (!n) return null;
  if (COUNTRY_TO_FOLDER[n]) return COUNTRY_TO_FOLDER[n];
  for (const [k, v] of Object.entries(COUNTRY_TO_FOLDER)) {
    if (n.includes(k) || k.includes(n)) return v;
  }
  const direct = ['USA', 'UK', 'Brazil', 'France', 'Germany', 'India', 'Japan'];
  for (const d of direct) {
    if (d.toLowerCase() === n) return d;
  }
  return null;
}

function hashToInt(s) {
  const h = createHash('sha256').update(s).digest();
  return h.readUInt32BE(0);
}

let cachedByCountry = null;

function collectImagesRecursive(absDir, relFromDatasetRoot) {
  const out = [];
  let entries;
  try {
    entries = fs.readdirSync(absDir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = path.join(absDir, e.name);
    if (e.isDirectory()) {
      out.push(...collectImagesRecursive(full, `${relFromDatasetRoot}/${e.name}`));
    } else if (/\.(jpe?g|png|webp)$/i.test(e.name)) {
      const rel = `${relFromDatasetRoot}/${e.name}`.replace(/\\/g, '/');
      out.push(`/uploads/dataset${rel}`);
    }
  }
  return out;
}

function buildIndex() {
  const byCountry = {};
  if (!fs.existsSync(DATASET_PUBLIC)) {
    return byCountry;
  }
  const top = fs.readdirSync(DATASET_PUBLIC, { withFileTypes: true });
  for (const ent of top) {
    if (!ent.isDirectory() || ent.name.startsWith('.')) continue;
    const countryPath = path.join(DATASET_PUBLIC, ent.name);
    const relBase = `/${ent.name}`;
    const images = [];
    for (const sub of ['interests', 'relationship_intent']) {
      const subPath = path.join(countryPath, sub);
      if (!fs.existsSync(subPath)) continue;
      images.push(...collectImagesRecursive(subPath, `${relBase}/${sub}`));
    }
    if (images.length) {
      byCountry[ent.name] = images;
    }
  }
  return byCountry;
}

function getIndex() {
  if (!cachedByCountry) {
    cachedByCountry = buildIndex();
  }
  return cachedByCountry;
}

let cachedAllNestedPaths = null;

/** All nested images (interests + relationship_intent) merged — used when region country has no dataset folder. */
function getAllNestedPaths() {
  if (!cachedAllNestedPaths) {
    const idx = getIndex();
    cachedAllNestedPaths = Object.values(idx).flat();
  }
  return cachedAllNestedPaths;
}

function scoreFolderName(folderName, tags) {
  const f = folderName.toLowerCase();
  let s = 0;
  for (const tag of tags) {
    const slug = String(tag)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const parts = slug.split('-').filter((x) => x.length > 2);
    for (const part of parts) {
      if (f.includes(part)) s += 2;
    }
    const compact = slug.replace(/-/g, '');
    if (compact.length > 3 && f.includes(compact)) s += 3;
  }
  return s;
}

function pickFromPathList(paths, salt, tags, poolKey = 'global') {
  if (!paths?.length) return null;

  const tagList = (tags || []).map(String).filter(Boolean);
  if (tagList.length === 0) {
    const i = hashToInt(salt) % paths.length;
    return paths[i];
  }

  const groups = new Map();
  for (const p of paths) {
    const m = p.match(/\/(interests|relationship_intent)\/([^/]+)\//);
    if (!m) continue;
    const folder = m[2];
    if (!groups.has(folder)) groups.set(folder, []);
    groups.get(folder).push(p);
  }
  if (groups.size === 0) {
    const i = hashToInt(salt) % paths.length;
    return paths[i];
  }

  let bestScore = 0;
  const scored = [];
  for (const [folderName, arr] of groups) {
    const sc = scoreFolderName(folderName, tagList);
    scored.push({ folderName, arr, sc });
    if (sc > bestScore) bestScore = sc;
  }

  let pool = [];
  if (bestScore > 0) {
    for (const x of scored) {
      if (x.sc === bestScore) pool.push(...x.arr);
    }
  }
  if (!pool.length) {
    pool = paths;
  }
  const j = hashToInt(`${salt}|${poolKey}`) % pool.length;
  return pool[j];
}

function pickFromCountryPaths(countryFolder, salt, tags) {
  const idx = getIndex();
  const paths = idx[countryFolder];
  return pickFromPathList(paths, salt, tags, countryFolder);
}

/**
 * Stable image for synthetic users + seeded posts.
 * Prefers `public/uploads/dataset/{Country}/interests|relationship_intent/...` when `country` maps to a folder.
 * Optional `tags` (slugs or phrases) bias folder choice via name matching.
 */
export function pickDatasetImagePath(salt, ctx = {}) {
  const { country, tags } = ctx;
  const folder = country ? resolveDatasetCountryFolder(country) : null;
  if (folder) {
    const picked = pickFromCountryPaths(folder, salt, tags);
    if (picked) return picked;
  }

  /** Regions like Canada / Australia / Sri Lanka have no dataset folder — use full nested library, not flat `01.jpg` only. */
  const globalNested = pickFromPathList(getAllNestedPaths(), salt, tags, 'nested-fallback');
  if (globalNested) return globalNested;

  if (!FEED_DATASET_IMAGES.length) {
    throw new Error('FEED_DATASET_IMAGES is empty — add files under public/uploads/dataset/');
  }
  const i = hashToInt(String(salt)) % FEED_DATASET_IMAGES.length;
  const imgPath = FEED_DATASET_IMAGES[i];
  if (!imgPath.startsWith('/uploads/dataset/')) {
    throw new Error(`Invalid dataset path (must be /uploads/dataset/*): ${imgPath}`);
  }
  return imgPath;
}

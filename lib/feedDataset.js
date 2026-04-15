import { createHash, randomBytes } from 'crypto';
import { TURN_ON_TAGS, RELATIONSHIP_GOAL_TAGS } from '@/lib/registrationOptions';
import { pickDatasetImagePath } from '@/lib/datasetMedia';

export { pickDatasetImagePath };

/** Visual buckets for tagging */
export const FEED_CATEGORIES = [
  'lifestyle',
  'nightlife',
  'fitness',
  'travel',
  'fashion',
  'creative',
  'urban',
  'nature',
];

const TAG_TO_CATEGORY_RULES = [
  ['nightlife', ['club', 'party', 'social', 'event', 'gathering', 'meet']],
  ['fitness', ['fit', 'yoga', 'gym', 'body', 'curves', 'petite', 'bbw', 'bhm', 'mature', 'milf', 'dilf', 'gilf']],
  ['travel', ['travel', 'outdoor', 'beach', 'adventure', 'fun']],
  ['fashion', ['lingerie', 'lace', 'leather', 'latex', 'nylon', 'style']],
  ['creative', ['roleplay', 'fiction', 'asmr', 'webcam', 'talk', 'games']],
  ['urban', ['city', 'urban', 'discreet', 'hookup', 'casual', 'online']],
  ['nature', ['outdoor', 'temperature', 'tickle']],
];

export function mapTagToCategory(tag) {
  const lower = String(tag).toLowerCase();
  for (const [cat, keys] of TAG_TO_CATEGORY_RULES) {
    if (keys.some((k) => lower.includes(k))) return cat;
  }
  const idx = hashToInt(lower) % FEED_CATEGORIES.length;
  return FEED_CATEGORIES[idx];
}

function hashToInt(s) {
  const h = createHash('sha256').update(s).digest();
  return h.readUInt32BE(0);
}

export function slugifyTag(tag) {
  return String(tag)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'tag';
}

/** Legacy DB rows may still use `/feed-dataset/NN.svg|jpg` — map to `/uploads/dataset/NN.jpg`. */
export function normalizeFeedDatasetUrl(url) {
  const s = String(url ?? '').trim();
  if (!s) return s;
  const m = /^\/feed-dataset\/(\d{2})\.(svg|jpg|jpeg)$/i.exec(s);
  if (m) return `/uploads/dataset/${m[1]}.jpg`;
  return s;
}

/**
 * Feed API: keep real user uploads (`/uploads/*`) and local dataset (`/uploads/dataset/*`).
 * Any remote `http(s):` URL or unknown local path maps onto a local dataset path (see `datasetMedia.js`).
 */
export function sanitizeFeedMediaUrl(url, salt = 's') {
  const raw = String(url ?? '').trim();
  if (!raw) return pickDatasetImagePath(salt);

  if (raw.startsWith('/uploads/')) return raw;
  if (raw.startsWith('/feed-dataset/')) {
    const normalized = normalizeFeedDatasetUrl(raw);
    if (normalized.startsWith('/uploads/dataset/')) return normalized;
    return pickDatasetImagePath(salt);
  }

  if (/^https?:\/\//i.test(raw)) {
    return pickDatasetImagePath(salt);
  }

  if (raw.startsWith('/')) {
    return pickDatasetImagePath(salt);
  }

  return pickDatasetImagePath(salt);
}

/** Normalize post + populated author for GET /api/posts (and similar). */
export function sanitizePostForFeedResponse(post) {
  if (!post || typeof post !== 'object') return post;
  const id = post._id?.toString?.() || 'post';
  const images = Array.isArray(post.images)
    ? post.images.map((img, i) => {
        const base = img && typeof img === 'object' ? img : {};
        return {
          ...base,
          url: sanitizeFeedMediaUrl(base?.url, `${id}|img${i}`),
          publicId: sanitizeFeedMediaUrl(base?.publicId || base?.url, `${id}|pid${i}`),
        };
      })
    : post.images;

  let author = post.author;
  if (author && typeof author === 'object') {
    const aid = author._id?.toString?.() || 'author';
    author = {
      ...author,
      avatar: author.avatar ? sanitizeFeedMediaUrl(author.avatar, `${aid}|av`) : author.avatar,
    };
  }

  return { ...post, images, author };
}

const DISPLAY_NAMES = [
  'Alex', 'Jordan', 'Riley', 'Casey', 'Morgan', 'Quinn', 'Avery', 'Skyler',
  'Jamie', 'Reese', 'Drew', 'Blake', 'Cameron', 'Sage', 'River', 'Phoenix',
];

export function pickDisplayName(seedKey) {
  const i = hashToInt(seedKey) % DISPLAY_NAMES.length;
  return DISPLAY_NAMES[i];
}

export function randomDisplayName() {
  const base = DISPLAY_NAMES[Math.floor(Math.random() * DISPLAY_NAMES.length)];
  return `${base}${Math.floor(100 + Math.random() * 899)}`;
}

const ALL_TAG_POOL = [...new Set([...TURN_ON_TAGS, ...RELATIONSHIP_GOAL_TAGS])];

export function randomDiscoveryTags(countrySlug) {
  const n = 2 + Math.floor(Math.random() * 3);
  const tags = new Set();
  while (tags.size < n) {
    tags.add(slugifyTag(ALL_TAG_POOL[Math.floor(Math.random() * ALL_TAG_POOL.length)]));
  }
  if (countrySlug) tags.add(String(countrySlug).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  return [...tags].slice(0, 6);
}

export function tagsFromUserProfile(user) {
  const pool = [
    ...(user.turnOns || []),
    ...(user.relationshipGoals || []),
    ...(user.interests || []),
  ].map((s) => slugifyTag(String(s))).filter(Boolean);
  if (pool.length === 0) return randomDiscoveryTags(user.location?.country || '');
  const out = new Set();
  while (out.size < Math.min(5, pool.length)) {
    out.add(pool[Math.floor(Math.random() * pool.length)]);
  }
  if (user.location?.country) out.add(user.location.country.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  return [...out].slice(0, 6);
}

export const FALLBACK_REGIONS = [
  { country: 'United States', city: 'New York', lng: -74.006, lat: 40.7128 },
  { country: 'United Kingdom', city: 'London', lng: -0.1276, lat: 51.5074 },
  { country: 'Canada', city: 'Toronto', lng: -79.3832, lat: 43.6532 },
  { country: 'Australia', city: 'Sydney', lng: 151.2093, lat: -33.8688 },
  { country: 'France', city: 'Paris', lng: 2.3522, lat: 48.8566 },
  { country: 'Germany', city: 'Berlin', lng: 13.405, lat: 52.52 },
  { country: 'Sri Lanka', city: 'Colombo', lng: 79.8612, lat: 6.9271 },
];

export function pickFallbackRegion() {
  return FALLBACK_REGIONS[Math.floor(Math.random() * FALLBACK_REGIONS.length)];
}

export function jitterCoords(lng, lat) {
  return [
    lng + (Math.random() - 0.5) * 0.06,
    lat + (Math.random() - 0.5) * 0.06,
  ];
}

export function randomIdPart() {
  return randomBytes(5).toString('hex');
}

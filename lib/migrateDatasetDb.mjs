import { pickDatasetImagePath } from './datasetMedia.js';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Story from '../models/Story.js';

function slugifyTag(tag) {
  return (
    String(tag)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'tag'
  );
}

function normalizeFeedDatasetUrl(url) {
  const s = String(url ?? '').trim();
  if (!s) return s;
  const m = /^\/feed-dataset\/(\d{2})\.(svg|jpg|jpeg)$/i.exec(s);
  if (m) return `/uploads/dataset/${m[1]}.jpg`;
  return s;
}

function isUserUploadPath(url) {
  if (!url || typeof url !== 'string') return false;
  return (
    url.startsWith('/uploads/posts/') ||
    url.startsWith('/uploads/avatars/') ||
    url.startsWith('/uploads/gallery/') ||
    url.startsWith('/uploads/stories/')
  );
}

function isNestedDatasetUrl(url) {
  return /\/uploads\/dataset\/[^/]+\/(interests|relationship_intent)\//i.test(String(url));
}

export function needsDatasetMigration(url) {
  const raw = String(url ?? '').trim();
  if (!raw || isUserUploadPath(raw)) return false;
  if (/^https?:\/\//i.test(raw)) return false;

  const u = normalizeFeedDatasetUrl(raw);
  if (isNestedDatasetUrl(u)) return false;

  if (u.startsWith('/feed-dataset/')) return true;
  if (u.startsWith('/uploads/dataset/')) {
    if (/\/uploads\/dataset\/\d{2}\.(jpe?g|png|webp)$/i.test(u)) return true;
    if (!u.includes('/interests/') && !u.includes('/relationship_intent/')) return true;
  }
  return false;
}

function tagsForUserDoc(u) {
  const out = new Set([...(u.discoveryTags || [])]);
  for (const t of [...(u.turnOns || []), ...(u.relationshipGoals || []), ...(u.interests || [])]) {
    out.add(slugifyTag(String(t)));
  }
  return [...out].filter(Boolean);
}

function migrateOneUrl(url, salt, country, tags) {
  const normalized = normalizeFeedDatasetUrl(String(url ?? ''));
  if (!needsDatasetMigration(normalized)) return normalized;
  return pickDatasetImagePath(salt, { country, tags });
}

/**
 * Rewrites legacy `/feed-dataset/*` and flat `/uploads/dataset/NN.jpg` URLs to nested
 * `uploads/dataset/{Country}/interests|relationship_intent/...` paths using stored country + tags.
 *
 * @param {{ dryRun?: boolean }} opts
 */
export async function runDatasetImageMigration(opts = {}) {
  const dryRun = Boolean(opts.dryRun);

  let usersUpdated = 0;
  let postsUpdated = 0;
  let storiesUpdated = 0;

  const synthUsers = await User.find({ isSynthetic: true }).lean();
  for (const doc of synthUsers) {
    const country = doc.location?.country;
    const tags = tagsForUserDoc(doc);
    const $set = {};

    if (doc.avatar && needsDatasetMigration(doc.avatar)) {
      const next = migrateOneUrl(doc.avatar, `${doc._id}|mig-avatar`, country, tags);
      if (next !== doc.avatar) $set.avatar = next;
    }
    if (doc.coverPhoto && needsDatasetMigration(doc.coverPhoto)) {
      const next = migrateOneUrl(doc.coverPhoto, `${doc._id}|mig-cover`, country, tags);
      if (next !== doc.coverPhoto) $set.coverPhoto = next;
    }

    const photos = Array.isArray(doc.photos) ? doc.photos.map((p) => ({ ...p })) : [];
    let photosChanged = false;
    for (let i = 0; i < photos.length; i += 1) {
      const p = photos[i];
      if (!p?.url || !needsDatasetMigration(p.url)) continue;
      const next = migrateOneUrl(p.url, `${doc._id}|mig-photo${i}`, country, tags);
      if (next !== p.url) {
        photos[i] = { ...p, url: next, publicId: next };
        photosChanged = true;
      }
    }
    if (photosChanged) $set.photos = photos;

    if (Object.keys($set).length === 0) continue;
    if (!dryRun) {
      await User.updateOne({ _id: doc._id }, { $set });
    }
    usersUpdated += 1;
  }

  const posts = await Post.find({}).populate('author', 'location discoveryTags turnOns relationshipGoals interests').lean();
  for (const doc of posts) {
    const author = doc.author;
    const country =
      doc.feedRegionCountry ||
      (author && typeof author === 'object' ? author.location?.country : null);
    let tags = Array.isArray(doc.discoveryTags) ? [...doc.discoveryTags] : [];
    if (author && typeof author === 'object' && tags.length === 0) {
      tags = tagsForUserDoc(author);
    }
    const images = Array.isArray(doc.images) ? doc.images.map((x) => ({ ...x })) : [];
    let changed = false;
    for (let i = 0; i < images.length; i += 1) {
      const row = images[i];
      const u = row?.url;
      if (!u || !needsDatasetMigration(u)) continue;
      const next = migrateOneUrl(u, `${doc._id}|mig-img${i}`, country, tags);
      if (next !== u) {
        images[i] = { ...row, url: next, publicId: next };
        changed = true;
      }
    }
    if (!changed) continue;
    if (!dryRun) {
      await Post.updateOne({ _id: doc._id }, { $set: { images } });
    }
    postsUpdated += 1;
  }

  const stories = await Story.find({}).populate('author', 'location discoveryTags turnOns relationshipGoals interests').lean();
  for (const doc of stories) {
    const url = doc.media?.url;
    if (!url || !needsDatasetMigration(url)) continue;
    const author = doc.author;
    const country = author && typeof author === 'object' ? author.location?.country : null;
    const tags = author && typeof author === 'object' ? tagsForUserDoc(author) : [];
    const next = migrateOneUrl(url, `${doc._id}|mig-story`, country, tags);
    if (next === url) continue;
    if (!dryRun) {
      await Story.updateOne({ _id: doc._id }, { $set: { 'media.url': next } });
    }
    storiesUpdated += 1;
  }

  return { usersUpdated, postsUpdated, storiesUpdated, dryRun };
}

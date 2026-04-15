/**
 * Synthetic users and seeded posts use `pickDatasetImagePath` with country + tag context so images
 * come from `public/uploads/dataset/{Country}/interests/` and `relationship_intent/` (fallback: flat `NN.jpg`).
 * No external image APIs.
 */
import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Post from '@/models/Post';
import {
  mapTagToCategory,
  slugifyTag,
  pickDatasetImagePath,
  randomDisplayName,
  randomDiscoveryTags,
  tagsFromUserProfile,
  jitterCoords,
  randomIdPart,
  FEED_CATEGORIES,
} from '@/lib/feedDataset';
import { pickRandomRegionGlobally, pickNearbyRegionsForUser } from '@/lib/feedRegions';

const SYNTH_GENDERS = ['male', 'female', 'non-binary', 'other'];
const TARGET_PUBLIC_IMAGE_POSTS = 120;
const MAX_POSTS_PER_RUN = 32;
let cachedSynthPasswordHash;

export async function getSynthPasswordHash() {
  if (!cachedSynthPasswordHash) {
    cachedSynthPasswordHash = await bcrypt.hash(randomBytes(16).toString('hex'), 8);
  }
  return cachedSynthPasswordHash;
}

function buildSynthUserDoc(pwd, region, category, tagSlug) {
  const id = `${randomIdPart()}${Date.now().toString(36)}`;
  const username = `m${id}`.slice(0, 28);
  const email = `${id}@seed.local`;
  const { country, city, lng, lat } = region;
  const [glng, glat] = jitterCoords(lng, lat);
  const imgCtx = {
    country: region.country,
    tags: [tagSlug, category, country.toLowerCase().replace(/[^a-z0-9]+/g, '-')],
  };
  const avatar = pickDatasetImagePath(`${id}|av`, imgCtx);
  const g1 = pickDatasetImagePath(`${id}|p1`, imgCtx);
  const g2 = pickDatasetImagePath(`${id}|p2`, imgCtx);

  return {
    username,
    email,
    password: pwd,
    gender: SYNTH_GENDERS[Math.floor(Math.random() * SYNTH_GENDERS.length)],
    dateOfBirth: new Date(1990 + Math.floor(Math.random() * 15), Math.floor(Math.random() * 12), 15),
    interestedIn: ['male', 'female'],
    ageVerified: true,
    isSynthetic: true,
    seedSignature: `rnd-${id}`,
    discoveryTags: [tagSlug, category, country.toLowerCase().replace(/[^a-z0-9]+/g, '-')],
    displayName: randomDisplayName(),
    profileHeadline: '',
    avatar,
    photos: [
      { url: g1, publicId: '', isPrivate: false },
      { url: g2, publicId: '', isPrivate: false },
    ],
    location: {
      type: 'Point',
      coordinates: [glng, glat],
      city,
      country,
      countryCode: '',
      formattedAddress: [city, country].filter(Boolean).join(', '),
    },
    turnOns: [],
    relationshipGoals: [],
    interests: [],
    termsAcceptedAt: new Date(),
    isOnline: Math.random() > 0.35,
    profileComplete: true,
    lookingFor: '',
  };
}

function buildPostDoc(authorId, salt, region, discoveryTags) {
  const imgCtx = { country: region.country, tags: discoveryTags };
  const img1 = pickDatasetImagePath(`${salt}|1`, imgCtx);
  const img2 = pickDatasetImagePath(`${salt}|2`, imgCtx);
  return {
    author: authorId,
    content: '',
    images: [
      { url: img1, publicId: img1 },
      { url: img2, publicId: img2 },
    ],
    visibility: 'public',
    discoveryTags,
    feedRegionCountry: region.country,
    feedRegionCity: region.city,
  };
}

export async function ensureGlobalFeedPool() {
  await connectDB();

  let prevCount = -1;
  let lastResult = { ok: false, count: 0 };

  for (let round = 0; round < 4; round += 1) {
    const count = await Post.countDocuments({
      visibility: 'public',
      'images.0': { $exists: true },
    });
    if (count >= TARGET_PUBLIC_IMAGE_POSTS) {
      return { ok: true, skipped: round === 0, count };
    }
    if (count === prevCount && round > 0) {
      break;
    }
    prevCount = count;

    const gap = TARGET_PUBLIC_IMAGE_POSTS - count;
    const budgetPosts = Math.min(MAX_POSTS_PER_RUN, Math.max(gap, 8));
    const numUsers = Math.ceil(budgetPosts / 2);
    const pwd = await getSynthPasswordHash();

    const userDocs = [];
    for (let i = 0; i < numUsers; i += 1) {
      const region = pickRandomRegionGlobally();
      const category = FEED_CATEGORIES[Math.floor(Math.random() * FEED_CATEGORIES.length)];
      const tagSlug = slugifyTag(
        randomDiscoveryTags(region.country.toLowerCase().replace(/[^a-z0-9]+/g, '-'))[0]
      );
      userDocs.push(buildSynthUserDoc(pwd, region, category, tagSlug));
    }

    let inserted = [];
    try {
      inserted = await User.insertMany(userDocs, { ordered: false });
    } catch (e) {
      inserted = e.insertedDocs || [];
      if (!inserted?.length) {
        console.error('ensureGlobalFeedPool users', e.message);
      }
    }

    if (!inserted.length) {
      for (const doc of userDocs.slice(0, 12)) {
        try {
          inserted.push(await User.create(doc));
        } catch (err) {
          console.error('ensureGlobalFeedPool User.create', err.message);
        }
      }
    }
    if (!inserted.length) {
      lastResult = { ok: false, count, insertedUsers: 0, reason: 'no-users' };
      continue;
    }

    const postDocs = [];
    for (const u of inserted) {
      const region = pickRandomRegionGlobally();
      const disc = randomDiscoveryTags(region.country.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
      const idStr = u._id.toString();
      postDocs.push(buildPostDoc(u._id, `${idStr}a`, region, disc));
      postDocs.push(buildPostDoc(u._id, `${idStr}b`, region, disc));
    }

    try {
      await Post.insertMany(postDocs, { ordered: false });
    } catch (e) {
      for (const pd of postDocs) {
        try {
          await Post.create(pd);
        } catch (err) {
          console.error('ensureGlobalFeedPool Post.create', err.message);
        }
      }
    }

    const newCount = await Post.countDocuments({
      visibility: 'public',
      'images.0': { $exists: true },
    });

    lastResult = {
      ok: true,
      insertedUsers: inserted.length,
      insertedPosts: postDocs.length,
      count: newCount,
      round,
    };
    if (newCount > count) {
      return lastResult;
    }
  }

  const finalCount = await Post.countDocuments({
    visibility: 'public',
    'images.0': { $exists: true },
  });
  return { ...lastResult, ok: finalCount > 0, count: finalCount };
}

/**
 * On signup: synthetic users + posts near the member’s country / coordinates (dataset images only).
 */
export async function seedInterestBurstForUser(userId) {
  await connectDB();
  const user = await User.findById(userId).select(
    'isSynthetic feedInterestBurstAt turnOns relationshipGoals interests location'
  );
  if (!user || user.isSynthetic) return { skipped: true };

  const globalWithImages = await Post.countDocuments({
    visibility: 'public',
    'images.0': { $exists: true },
  });

  if (user.feedInterestBurstAt) {
    if (globalWithImages > 0) return { skipped: true };
    await User.findByIdAndUpdate(userId, { $unset: { feedInterestBurstAt: 1 } });
  }

  const pwd = await getSynthPasswordHash();
  const tags = tagsFromUserProfile(user);
  const loc = user.location || {};
  const regions = pickNearbyRegionsForUser(
    {
      country: loc.country,
      city: loc.city,
      coordinates: loc.coordinates,
    },
    4
  );

  const userDocs = [];
  const metas = [];
  for (let i = 0; i < regions.length; i += 1) {
    const region = regions[i];
    const tag = tags[i % tags.length] || tags[0] || 'connection';
    const category = mapTagToCategory(tag);
    const tagSlug = slugifyTag(tag);
    userDocs.push(buildSynthUserDoc(pwd, region, category, tagSlug));
    metas.push({ region, category, disc: tags });
  }

  let inserted = [];
  try {
    inserted = await User.insertMany(userDocs, { ordered: false });
  } catch (e) {
    inserted = e.insertedDocs || [];
  }
  if (!inserted.length) {
    for (const doc of userDocs) {
      try {
        inserted.push(await User.create(doc));
      } catch {
        /* skip */
      }
    }
  }
  if (!inserted.length) {
    return { ok: false, reason: 'no-synth-users' };
  }

  const postDocs = [];
  for (let i = 0; i < inserted.length; i += 1) {
    const u = inserted[i];
    const { region, disc } = metas[i];
    const idStr = u._id.toString();
    postDocs.push(buildPostDoc(u._id, `${idStr}x`, region, disc));
    postDocs.push(buildPostDoc(u._id, `${idStr}y`, region, disc));
  }

  try {
    await Post.insertMany(postDocs, { ordered: false });
  } catch (e) {
    for (const pd of postDocs) {
      try {
        await Post.create(pd);
      } catch (err) {
        console.error('seedInterestBurstForUser Post.create', err.message);
      }
    }
  }

  const createdPosts = await Post.countDocuments({
    author: { $in: inserted.map((u) => u._id) },
    visibility: 'public',
    'images.0': { $exists: true },
  });

  if (createdPosts > 0) {
    await User.findByIdAndUpdate(userId, { feedInterestBurstAt: new Date() });
  }

  return { ok: createdPosts > 0, users: inserted.length, posts: createdPosts };
}

export async function seedFeedForNewUser(userId) {
  await ensureGlobalFeedPool();
  await seedInterestBurstForUser(userId);
}

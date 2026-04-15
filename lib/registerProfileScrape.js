import Post from '@/models/Post';
import User from '@/models/User';
import { scrapeImageUrlsFromPage } from '@/lib/scrapePageImages';
import { saveRemoteImageToUploads } from '@/lib/saveRemoteImage';
import { tagsFromUserProfile } from '@/lib/feedDataset';
import { resolveScrapeTarget } from '@/lib/scrapeSearchUrl';
import { getSynthPasswordHash } from '@/lib/feedSeeding';
import { insertScrapedSyntheticUsersAndPosts } from '@/lib/scrapedSynthUsers';
import {
  SCRAPE_ON_REGISTER,
  SCRAPER_SEARCH_SITE_ORIGIN,
  SCRAPE_MAX_PAGE_IMAGES,
  SCRAPE_SYNTH_MAX_USERS,
  SCRAPE_DOWNLOAD_CONCURRENCY,
  SCRAPE_ON_LOCATION_CHANGE,
  SCRAPE_CREATE_REAL_USER_POSTS,
  SCRAPE_ASSIGN_REAL_USER_PROFILE,
} from '@/config/scraper';
import { slugifyCountry } from '@/lib/countrySlug';
import {
  getCachedScrapedPathsForToday,
  clearScrapedImageFiles,
  markScrapeDoneForToday,
} from '@/lib/scrapeDailyCache';

/** 1 avatar + 3 gallery + 4 single-image posts */
const IMAGES_FOR_REAL_USER = 8;
/** avatar + 2 gallery + 2 posts (1 img each) */
const IMAGES_PER_SYNTH = 5;

async function downloadScrapedOrdered(urls, concurrency, countrySlug) {
  const subfolder = `scraped/${countrySlug}`;
  const saved = [];
  for (let i = 0; i < urls.length; i += concurrency) {
    const chunk = urls.slice(i, i + concurrency);
    const part = await Promise.all(
      chunk.map(async (u) => {
        try {
          return await saveRemoteImageToUploads(u, subfolder);
        } catch (e) {
          console.error('downloadScrapedOrdered', e?.message || e);
          return null;
        }
      })
    );
    for (const p of part) {
      if (p) saved.push(p);
    }
  }
  return saved;
}

function chunkPathsForSynths(paths, maxChunks) {
  const chunks = [];
  for (let i = 0; i < paths.length && chunks.length < maxChunks; i += IMAGES_PER_SYNTH) {
    const slice = paths.slice(i, i + IMAGES_PER_SYNTH);
    if (slice.length === IMAGES_PER_SYNTH) chunks.push(slice);
  }
  return chunks;
}

/**
 * Signup: one scrape → download all → optional real user avatar/gallery/posts (SCRAPE_ASSIGN_REAL_USER_PROFILE / SCRAPE_CREATE_REAL_USER_POSTS); rest → synthetic accounts + posts.
 * Location change: same scrape for new country → only synthetic users + posts (does not change real user’s photos).
 */
async function runScrapeOrchestrator(user, { mode }) {
  if (!String(SCRAPER_SEARCH_SITE_ORIGIN ?? '').trim()) {
    return { skipped: true, reason: 'no-origin' };
  }
  if (mode === 'signup' && !SCRAPE_ON_REGISTER) return { skipped: true, reason: 'disabled' };
  if (mode === 'location' && !SCRAPE_ON_LOCATION_CHANGE) return { skipped: true, reason: 'location-disabled' };

  const country = user.location?.country?.trim();
  if (!country) return { skipped: true, reason: 'no-country' };

  const resolved = resolveScrapeTarget({ url: '', country });
  if (!resolved.ok) {
    console.warn('runScrapeOrchestrator resolve', resolved.error);
    return { ok: false, reason: resolved.error };
  }

  const countrySlug = slugifyCountry(country);

  let saved = await getCachedScrapedPathsForToday(country);
  let fromDailyCache = Boolean(saved?.length);

  if (!saved?.length) {
    await clearScrapedImageFiles(countrySlug);

    let urls = [];
    try {
      urls = await scrapeImageUrlsFromPage({
        url: resolved.url,
        max: Math.min(SCRAPE_MAX_PAGE_IMAGES, 60),
        mode: 'thumb',
        scroll: 5,
        waitMs: 2800,
        scrollPauseMs: 900,
        selector: '',
      });
    } catch (e) {
      console.error('runScrapeOrchestrator scrape', e);
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }

    if (!urls.length) return { ok: false, reason: 'no-images' };

    saved = await downloadScrapedOrdered(urls, SCRAPE_DOWNLOAD_CONCURRENCY || 6, countrySlug);
    if (!saved.length) return { ok: false, reason: 'download-failed' };
    await markScrapeDoneForToday(countrySlug);
    fromDailyCache = false;
  }

  if (!saved?.length) return { ok: false, reason: 'download-failed' };

  const pwd = await getSynthPasswordHash();
  const discoveryTags = tagsFromUserProfile(user);
  const locCountry = user.location?.country || '';
  const locCity = user.location?.city || '';
  const headline = String(user.profileHeadline || '').trim().slice(0, 500);

  let synthResult = { users: 0, posts: 0 };

  if (mode === 'signup') {
    if (SCRAPE_ASSIGN_REAL_USER_PROFILE) {
      if (saved.length >= IMAGES_FOR_REAL_USER) {
        const avatar = saved[0];
        const gallery = saved.slice(1, 4).map((p) => ({ url: p, publicId: '', isPrivate: false }));
        const postDocs = saved.slice(4, IMAGES_FOR_REAL_USER).map((p) => ({
          author: user._id,
          content: headline.slice(0, 280),
          images: [{ url: p, publicId: p }],
          visibility: 'public',
          discoveryTags,
          feedRegionCountry: locCountry,
          feedRegionCity: locCity,
        }));

        await User.findByIdAndUpdate(user._id, { $set: { avatar, photos: gallery } });

        if (SCRAPE_CREATE_REAL_USER_POSTS && postDocs.length) {
          try {
            await Post.insertMany(postDocs, { ordered: false });
          } catch (e) {
            for (const pd of postDocs) {
              try {
                await Post.create(pd);
              } catch (err) {
                console.error('runScrapeOrchestrator Post.create', err?.message);
              }
            }
          }
        }
      } else if (saved.length > 0) {
        const avatar = saved[0];
        const galleryEnd = Math.min(4, saved.length);
        const gallery = saved.slice(1, galleryEnd).map((p) => ({ url: p, publicId: '', isPrivate: false }));
        const postDocs = saved.slice(galleryEnd).map((p) => ({
          author: user._id,
          content: headline.slice(0, 280),
          images: [{ url: p, publicId: p }],
          visibility: 'public',
          discoveryTags,
          feedRegionCountry: locCountry,
          feedRegionCity: locCity,
        }));
        await User.findByIdAndUpdate(user._id, { $set: { avatar, photos: gallery } });
        if (SCRAPE_CREATE_REAL_USER_POSTS && postDocs.length) {
          try {
            await Post.insertMany(postDocs, { ordered: false });
          } catch (e) {
            for (const pd of postDocs) {
              try {
                await Post.create(pd);
              } catch (err) {
                console.error('runScrapeOrchestrator Post.create', err?.message);
              }
            }
          }
        }
      }
    }

    let remainder = [];
    if (!SCRAPE_ASSIGN_REAL_USER_PROFILE) {
      remainder = [...saved];
    } else if (saved.length >= IMAGES_FOR_REAL_USER) {
      remainder = SCRAPE_CREATE_REAL_USER_POSTS
        ? saved.slice(IMAGES_FOR_REAL_USER)
        : saved.slice(4);
    }
    const chunks = chunkPathsForSynths(remainder, SCRAPE_SYNTH_MAX_USERS);
    if (chunks.length) {
      synthResult = await insertScrapedSyntheticUsersAndPosts(user, chunks, pwd);
    }
  } else {
    const chunks = chunkPathsForSynths(saved, SCRAPE_SYNTH_MAX_USERS);
    if (chunks.length) {
      synthResult = await insertScrapedSyntheticUsersAndPosts(user, chunks, pwd);
    }
  }

  return {
    ok: true,
    sourceUrl: resolved.url,
    imagesSaved: saved.length,
    fromDailyCache,
    mode,
    syntheticUsers: synthResult.users,
    syntheticPosts: synthResult.posts,
  };
}

export async function applySignupScrapeFromUserCountry(user) {
  return runScrapeOrchestrator(user, { mode: 'signup' });
}

export async function applyLocationScrapeForLocationChange(user) {
  return runScrapeOrchestrator(user, { mode: 'location' });
}

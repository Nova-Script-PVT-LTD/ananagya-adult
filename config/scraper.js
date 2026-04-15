/**
 * Scrape API: when you pass `country`, the target URL is built as
 * `{SCRAPER_SEARCH_SITE_ORIGIN}/search/a/{encodeURIComponent(country)}`.
 * Edit the origin below (https, no trailing slash).
 */
export const SCRAPER_SEARCH_SITE_ORIGIN = 'https://www.ixxx.com';

/** After signup, open that search URL using `user.location.country` and save thumbnails + starter posts. */
export const SCRAPE_ON_REGISTER = true;

/**
 * If true (and SCRAPE_ON_REGISTER), set the new member’s avatar + profile gallery from scraped images.
 * Set false so they keep a blank/default avatar until they upload (scraped images go to synthetic users only).
 */
export const SCRAPE_ASSIGN_REAL_USER_PROFILE = false;

/**
 * If true (and SCRAPE_ON_REGISTER), the new account gets up to 4 public posts with scraped images
 * (caption = their profile headline). Requires SCRAPE_ASSIGN_REAL_USER_PROFILE for the same image slots.
 */
export const SCRAPE_CREATE_REAL_USER_POSTS = false;

/** When profile location country changes, scrape again and add synthetic users + posts for that region. */
export const SCRAPE_ON_LOCATION_CHANGE = true;

/** Max `<img>` URLs collected from the search page (then downloaded in parallel). */
export const SCRAPE_MAX_PAGE_IMAGES = 40;

/** Max synthetic accounts created from one scrape batch (each needs 5 images after the real user’s 8 on signup). */
export const SCRAPE_SYNTH_MAX_USERS = 15;

/** Parallel downloads of remote thumbnails to disk. */
export const SCRAPE_DOWNLOAD_CONCURRENCY = 15;

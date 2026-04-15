import { SCRAPER_SEARCH_SITE_ORIGIN } from '@/config/scraper';

/**
 * Builds the search page URL: `{origin}/search/a/{encoded country}`.
 * Origin is set in `config/scraper.js` (`SCRAPER_SEARCH_SITE_ORIGIN`).
 */
export function resolveScrapeTarget({ url, country }) {
  const origin = String(SCRAPER_SEARCH_SITE_ORIGIN ?? '').trim();
  const c = typeof country === 'string' ? country.trim() : '';

  if (c) {
    if (!origin) {
      return {
        ok: false,
        error:
          'Set SCRAPER_SEARCH_SITE_ORIGIN in config/scraper.js when using country.',
      };
    }
    const base = origin.replace(/\/$/, '');
    const resolved = `${base}/search/a/${encodeURIComponent(c)}`;
    return { ok: true, url: resolved, builtFrom: 'country' };
  }

  const u = typeof url === 'string' ? url.trim() : '';
  if (u && /^https?:\/\//i.test(u)) {
    return { ok: true, url: u, builtFrom: 'url' };
  }

  return {
    ok: false,
    error:
      'Provide either `country` (see config/scraper.js) or a full `url` starting with http(s)://',
  };
}

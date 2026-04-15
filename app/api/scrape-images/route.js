/**
 * Image scraping (Puppeteer).
 *
 * Option A — user’s country → `{origin}/search/a/{encoded country}` (origin: `config/scraper.js`)
 *   GET  ?country=Sri%20Lanka&max=30
 *   POST { "country": "Sri Lanka" }
 *
 * Option B — full page URL:
 *   GET  ?url=https://...
 *   POST { "url": "https://..." }
 *
 * If SCRAPER_API_SECRET is set in env, send header: x-scrape-secret: <same value>
 */
import { NextResponse } from 'next/server';
import { scrapeImageUrlsFromPage } from '@/lib/scrapePageImages';
import { resolveScrapeTarget } from '@/lib/scrapeSearchUrl';

export const runtime = 'nodejs';
export const maxDuration = 90;

function checkSecret(req) {
  const secret = process.env.SCRAPER_API_SECRET;
  if (!secret) return true;
  const h = req.headers.get('x-scrape-secret');
  return h === secret;
}

function parseQuery(urlObj) {
  const sp = urlObj.searchParams;
  return {
    url: sp.get('url') || '',
    country: sp.get('country') || '',
    max: Math.min(parseInt(sp.get('max') || '50', 10) || 50, 200),
    mode: sp.get('mode') === 'thumb' ? 'thumb' : 'full',
    scroll: Math.min(parseInt(sp.get('scroll') || '4', 10) || 4, 20),
    waitMs: Math.min(parseInt(sp.get('wait') || '2000', 10) || 2000, 15000),
    scrollPauseMs: Math.min(parseInt(sp.get('scrollPause') || '800', 10) || 800, 5000),
    selector: sp.get('selector') || '',
  };
}

export async function GET(request) {
  if (!checkSecret(request)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const urlObj = new URL(request.url);
  const params = parseQuery(urlObj);
  if (!params.url.trim() && !params.country.trim()) {
    return NextResponse.json(
      { ok: false, error: 'Missing ?country=... or ?url=https://...' },
      { status: 400 }
    );
  }
  return runScrape(params);
}

export async function POST(request) {
  if (!checkSecret(request)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  let body = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const params = {
    url: typeof body.url === 'string' ? body.url : '',
    country: typeof body.country === 'string' ? body.country : '',
    max: Math.min(Number(body.max) || 50, 200),
    mode: body.mode === 'thumb' ? 'thumb' : 'full',
    scroll: Math.min(Number(body.scroll) || 4, 20),
    waitMs: Math.min(Number(body.wait) || 2000, 15000),
    scrollPauseMs: Math.min(Number(body.scrollPause) || 800, 5000),
    selector: typeof body.selector === 'string' ? body.selector : '',
  };

  if (!params.url.trim() && !params.country.trim()) {
    return NextResponse.json(
      { ok: false, error: 'Body must include "country" or "url"' },
      { status: 400 }
    );
  }

  return runScrape(params);
}

async function runScrape({
  url,
  country,
  max,
  mode,
  scroll,
  waitMs,
  scrollPauseMs,
  selector,
}) {
  const resolved = resolveScrapeTarget({ url, country });
  if (!resolved.ok) {
    return NextResponse.json({ ok: false, error: resolved.error }, { status: 400 });
  }

  const targetUrl = resolved.url;

  try {
    const urls = await scrapeImageUrlsFromPage({
      url: targetUrl,
      max,
      mode,
      scroll,
      waitMs,
      scrollPauseMs,
      selector,
    });
    return NextResponse.json({
      ok: true,
      sourceUrl: targetUrl,
      resolvedFrom: resolved.builtFrom,
      count: urls.length,
      urls,
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}

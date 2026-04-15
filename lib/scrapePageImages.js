import { normalizeHttpUrl } from '@/lib/httpUrl';
import { launchPuppeteerBrowser } from '@/lib/puppeteerBrowser';

/**
 * @param {{ url: string, max?: number, mode?: 'full'|'thumb', scroll?: number, waitMs?: number, scrollPauseMs?: number, selector?: string }} opts
 * @returns {Promise<string[]>}
 */
export async function scrapeImageUrlsFromPage(opts) {
  const {
    url,
    max = 50,
    mode = 'full',
    scroll = 4,
    waitMs = 2000,
    scrollPauseMs = 800,
    selector = '',
  } = opts;

  const targetUrl = normalizeHttpUrl(url);
  const maxN = Math.min(Math.max(1, Number(max) || 50), 200);
  const modeN = mode === 'thumb' ? 'thumb' : 'full';
  const scrollN = Math.min(Math.max(0, Number(scroll) || 0), 20);
  const wait = Math.min(Math.max(0, Number(waitMs) || 0), 15000);
  const pause = Math.min(Math.max(0, Number(scrollPauseMs) || 0), 5000);
  const sel = typeof selector === 'string' ? selector : '';

  let browser;
  try {
    browser = await launchPuppeteerBrowser();
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    await page.setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // `networkidle2` often never resolves on sites with long-polling / ads; `load` is more reliable.
    await page.goto(targetUrl, { waitUntil: 'load', timeout: 90000 });
    await new Promise((r) => setTimeout(r, wait));

    for (let i = 0; i < scrollN; i += 1) {
      await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
      await new Promise((r) => setTimeout(r, pause));
    }

    const imageUrls = await page.evaluate(
      (maxN, modeN, sel) => {
        function bestFromSrcset(srcset) {
          if (!srcset || !String(srcset).trim()) return null;
          let bestUrl = null;
          let best = -1;
          for (const part of String(srcset).split(',')) {
            const p = part.trim();
            if (!p) continue;
            const bits = p.split(/\s+/);
            const u = bits[0];
            let score = 0;
            if (bits.length > 1) {
              const desc = bits[bits.length - 1];
              const mw = desc.match(/^(\d+)w$/);
              if (mw) score = parseInt(mw[1], 10);
              else if (desc.endsWith('x')) {
                const n = parseFloat(desc.slice(0, -1));
                if (!Number.isNaN(n)) score = n * 10000;
              }
            }
            if (score >= best) {
              best = score;
              bestUrl = u;
            }
          }
          return bestUrl;
        }
        function abs(base, u) {
          if (!u || typeof u !== 'string') return null;
          const t = u.trim();
          if (t.startsWith('data:')) return null;
          try {
            return new URL(t, base).href;
          } catch {
            return null;
          }
        }
        const fullAttrs = [
          'data-src-hq',
          'data-high-res-src',
          'data-zoomsrc',
          'data-fullsrc',
          'data-img-large',
          'data-large-src',
          'data-src-full',
          'data-original',
          'data-src',
          'data-lazy-src',
          'data-iurl',
        ];
        function urlsFromImg(img) {
          const base = document.location.href;
          const out = [];
          const add = (u) => {
            const a = abs(base, u);
            if (a) out.push(a);
          };
          if (modeN === 'full') {
            for (const attr of fullAttrs) add(img.getAttribute(attr));
            const ss = img.getAttribute('srcset') || img.getAttribute('data-srcset');
            add(bestFromSrcset(ss || ''));
            add(img.getAttribute('src'));
          } else {
            add(img.getAttribute('src'));
            for (const attr of fullAttrs) add(img.getAttribute(attr));
            const ss = img.getAttribute('srcset') || img.getAttribute('data-srcset');
            add(bestFromSrcset(ss || ''));
          }
          const seen = new Set();
          const deduped = [];
          for (const u of out) {
            if (!seen.has(u)) {
              seen.add(u);
              deduped.push(u);
            }
          }
          return deduped;
        }
        const root = sel ? document.querySelector(sel) : document;
        if (!root) return [];
        const imgs = root.querySelectorAll('img');
        const seen = new Set();
        const collected = [];
        for (const img of imgs) {
          if (collected.length >= maxN) break;
          const candidates = urlsFromImg(img);
          for (const u of candidates) {
            if (!seen.has(u)) {
              seen.add(u);
              collected.push(u);
              break;
            }
          }
        }
        const pictureSources = root.querySelectorAll(
          'picture source[srcset], picture source[data-srcset]'
        );
        for (const el of pictureSources) {
          if (collected.length >= maxN) break;
          const ss = el.getAttribute('srcset') || el.getAttribute('data-srcset') || '';
          const u = abs(document.location.href, bestFromSrcset(ss));
          if (u && !seen.has(u)) {
            seen.add(u);
            collected.push(u);
          }
        }
        return collected.slice(0, maxN);
      },
      maxN,
      modeN,
      sel
    );

    return Array.isArray(imageUrls) ? imageUrls : [];
  } finally {
    if (browser) await browser.close();
  }
}

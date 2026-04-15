import { existsSync } from 'fs';
import { launch, executablePath } from 'puppeteer';

const LAUNCH_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',
  '--window-size=1920,1080',
];

const SYSTEM_CHROME = {
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: '/usr/bin/google-chrome-stable',
  win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
};

/**
 * Launches Chrome for Puppeteer: tries Puppeteer cache, then PUPPETEER_EXECUTABLE_PATH, then system Chrome.
 */
export async function launchPuppeteerBrowser() {
  const base = { headless: true, args: LAUNCH_ARGS };

  const candidates = [];
  const envExe = process.env.PUPPETEER_EXECUTABLE_PATH?.trim();
  if (envExe) candidates.push(envExe);

  try {
    const p = executablePath();
    if (p && existsSync(p)) candidates.push(p);
  } catch {
    /* cache path not ready */
  }

  const sys = SYSTEM_CHROME[process.platform];
  if (sys && existsSync(sys)) candidates.push(sys);

  const seen = new Set();
  const ordered = [];
  for (const c of candidates) {
    if (!c || seen.has(c)) continue;
    seen.add(c);
    ordered.push(c);
  }

  let lastErr;
  for (const executablePathOpt of ordered) {
    try {
      return await launch({ ...base, executablePath: executablePathOpt });
    } catch (e) {
      lastErr = e;
    }
  }

  try {
    return await launch(base);
  } catch (e) {
    lastErr = e;
  }

  const hint =
    'Run: npm run puppeteer:install-chrome\n' +
    'Or install Google Chrome, or set PUPPETEER_EXECUTABLE_PATH to your Chrome/Chromium binary.';
  throw new Error(`${lastErr?.message || lastErr}\n\n${hint}`);
}

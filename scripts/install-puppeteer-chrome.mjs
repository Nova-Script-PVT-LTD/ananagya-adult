#!/usr/bin/env node
/**
 * Downloads the Chrome build expected by this Puppeteer version (~once per npm install).
 * Skip with: SKIP_PUPPETEER_BROWSER_INSTALL=1 npm install
 */
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

if (process.env.SKIP_PUPPETEER_BROWSER_INSTALL === '1') {
  process.exit(0);
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(root, 'node_modules', 'puppeteer', 'lib', 'cjs', 'puppeteer', 'node', 'cli.js');

const r = spawnSync(process.execPath, [cli, 'browsers', 'install', 'chrome'], {
  cwd: root,
  stdio: 'inherit',
});

process.exit(r.status === 0 ? 0 : r.status ?? 1);

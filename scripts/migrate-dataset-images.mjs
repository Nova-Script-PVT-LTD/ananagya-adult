#!/usr/bin/env node
/**
 * Rewrites legacy dataset image URLs in MongoDB to nested paths under
 * public/uploads/dataset/{Country}/interests|relationship_intent/.
 *
 * Usage:
 *   node scripts/migrate-dataset-images.mjs
 *   node scripts/migrate-dataset-images.mjs --dry-run
 *
 * Requires MONGODB_URI (e.g. in .env.local). Loads .env.local manually if present.
 *
 * Node may print MODULE_TYPELESS_PACKAGE_JSON when loading `lib/datasetMedia.js`; safe to ignore.
 */
import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { runDatasetImageMigration } from '../lib/migrateDatasetDb.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnvLocal() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!existsSync(envPath)) return;
  const raw = readFileSync(envPath, 'utf8');
  for (const line of raw.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

loadEnvLocal();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Missing MONGODB_URI. Add it to .env.local or export it in the shell.');
  process.exit(1);
}

const dryRun = process.argv.includes('--dry-run');

await mongoose.connect(uri);
try {
  const stats = await runDatasetImageMigration({ dryRun });
  if (dryRun) {
    console.log('[dry-run] Would update (no writes):');
  } else {
    console.log('Done.');
  }
  console.log(JSON.stringify(stats, null, 2));
} finally {
  await mongoose.disconnect();
}

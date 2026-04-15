import { createHash } from 'crypto';
import { normalizeCountryKey } from '@/lib/feedRegions';
import { randomDisplayName } from '@/lib/feedDataset';

/** First-name pools keyed by normalized country substring (see normalizeCountryKey). */
const POOLS = {
  'sri lanka': [
    'Nimal', 'Kamal', 'Sanduni', 'Dilshan', 'Chamara', 'Tharindu', 'Nuwan', 'Ishara',
    'Ravindu', 'Kasun', 'Dinesh', 'Amaya', 'Dineth', 'Hiruni', 'Janith', 'Lakshan',
  ],
  india: [
    'Arjun', 'Priya', 'Rohan', 'Ananya', 'Vikram', 'Kavya', 'Aditya', 'Meera',
    'Rahul', 'Sneha', 'Dev', 'Isha', 'Karan', 'Riya',
  ],
  germany: [
    'Lukas', 'Hannah', 'Felix', 'Emma', 'Jonas', 'Mia', 'Leon', 'Lea',
    'Paul', 'Sophie', 'Tim', 'Laura',
  ],
  france: [
    'Lucas', 'Emma', 'Hugo', 'Léa', 'Louis', 'Chloé', 'Gabriel', 'Manon',
  ],
  'united kingdom': [
    'Oliver', 'Charlotte', 'Harry', 'Amelia', 'Jack', 'Isla', 'George', 'Poppy',
  ],
  'united states': [
    'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Quinn', 'Avery', 'Skyler',
  ],
  canada: [
    'Liam', 'Olivia', 'Noah', 'Emma', 'Lucas', 'Sophia', 'Ethan', 'Maya',
  ],
  australia: [
    'Jack', 'Olivia', 'Noah', 'Charlotte', 'William', 'Amelia', 'Oliver', 'Isla',
  ],
  uae: [
    'Omar', 'Fatima', 'Khalid', 'Layla', 'Hassan', 'Sara', 'Ali', 'Noor',
  ],
};

function poolForCountry(country) {
  const n = normalizeCountryKey(country);
  if (!n) return null;
  if (POOLS[n]) return POOLS[n];
  const hit = Object.keys(POOLS).find((k) => n.includes(k) || k.includes(n));
  return hit ? POOLS[hit] : null;
}

function hashToInt(s) {
  const h = createHash('sha256').update(String(s)).digest();
  return h.readUInt32BE(0);
}

/**
 * Display name biased toward the user’s country (e.g. Sri Lanka → local-style first names).
 * Falls back to generic `randomDisplayName()` when no pool matches.
 */
export function displayNameForCountry(country, seed = '') {
  const pool = poolForCountry(country);
  if (!pool?.length) return randomDisplayName();
  const i = hashToInt(`${country}|${seed}`) % pool.length;
  const base = pool[i];
  const suffix = 100 + (hashToInt(`${seed}|s`) % 900);
  return `${base}${suffix}`;
}

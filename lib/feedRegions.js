/**
 * Cities (lng, lat) grouped by country for “nearest” seed placement.
 * Extend this list as you add real dataset imagery per region.
 */
export const NEARBY_BY_COUNTRY = {
  'sri lanka': [
    { city: 'Colombo', country: 'Sri Lanka', lng: 79.8612, lat: 6.9271 },
    { city: 'Kandy', country: 'Sri Lanka', lng: 80.6337, lat: 7.2906 },
    { city: 'Galle', country: 'Sri Lanka', lng: 80.217, lat: 6.0329 },
    { city: 'Negombo', country: 'Sri Lanka', lng: 79.8358, lat: 7.2083 },
  ],
  'united states': [
    { city: 'New York', country: 'United States', lng: -74.006, lat: 40.7128 },
    { city: 'Los Angeles', country: 'United States', lng: -118.2437, lat: 34.0522 },
    { city: 'Chicago', country: 'United States', lng: -87.6298, lat: 41.8781 },
    { city: 'Miami', country: 'United States', lng: -80.1918, lat: 25.7617 },
    { city: 'Houston', country: 'United States', lng: -95.3698, lat: 29.7604 },
  ],
  'united kingdom': [
    { city: 'London', country: 'United Kingdom', lng: -0.1276, lat: 51.5074 },
    { city: 'Manchester', country: 'United Kingdom', lng: -2.2426, lat: 53.4808 },
    { city: 'Birmingham', country: 'United Kingdom', lng: -1.8904, lat: 52.4862 },
  ],
  canada: [
    { city: 'Toronto', country: 'Canada', lng: -79.3832, lat: 43.6532 },
    { city: 'Vancouver', country: 'Canada', lng: -123.1216, lat: 49.2827 },
    { city: 'Montreal', country: 'Canada', lng: -73.5673, lat: 45.5017 },
  ],
  australia: [
    { city: 'Sydney', country: 'Australia', lng: 151.2093, lat: -33.8688 },
    { city: 'Melbourne', country: 'Australia', lng: 144.9631, lat: -37.8136 },
    { city: 'Brisbane', country: 'Australia', lng: 153.0251, lat: -27.4698 },
  ],
  france: [
    { city: 'Paris', country: 'France', lng: 2.3522, lat: 48.8566 },
    { city: 'Lyon', country: 'France', lng: 4.8357, lat: 45.764 },
    { city: 'Marseille', country: 'France', lng: 5.3698, lat: 43.2965 },
  ],
  germany: [
    { city: 'Berlin', country: 'Germany', lng: 13.405, lat: 52.52 },
    { city: 'Munich', country: 'Germany', lng: 11.582, lat: 48.1351 },
    { city: 'Hamburg', country: 'Germany', lng: 9.9937, lat: 53.5511 },
  ],
  india: [
    { city: 'Mumbai', country: 'India', lng: 72.8777, lat: 19.076 },
    { city: 'Delhi', country: 'India', lng: 77.209, lat: 28.6139 },
    { city: 'Bangalore', country: 'India', lng: 77.5946, lat: 12.9716 },
  ],
  uae: [
    { city: 'Dubai', country: 'United Arab Emirates', lng: 55.2708, lat: 25.2048 },
    { city: 'Abu Dhabi', country: 'United Arab Emirates', lng: 54.3773, lat: 24.4539 },
  ],
};

const FLAT_ALL_REGIONS = Object.values(NEARBY_BY_COUNTRY).flat();

export function normalizeCountryKey(s) {
  return String(s || '')
    .toLowerCase()
    .trim()
    .replace(/\./g, '')
    .replace(/the /g, '');
}

/** Map common country names → NEARBY_BY_COUNTRY key */
function countryToKey(country) {
  const n = normalizeCountryKey(country);
  if (!n) return null;
  if (NEARBY_BY_COUNTRY[n]) return n;
  const aliases = {
    usa: 'united states',
    us: 'united states',
    america: 'united states',
    uk: 'united kingdom',
    england: 'united kingdom',
    'great britain': 'united kingdom',
    uae: 'uae',
    dubai: 'uae',
  };
  if (aliases[n]) return aliases[n];
  const hit = Object.keys(NEARBY_BY_COUNTRY).find((k) => n.includes(k) || k.includes(n));
  return hit || null;
}

function haversineKm(lng1, lat1, lng2, lat2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/**
 * Pick a city in / near the user’s country, biased toward closest hubs when coords exist.
 */
export function pickRegionNearUser(location) {
  const country = location?.country;
  const lng = location?.coordinates?.[0];
  const lat = location?.coordinates?.[1];
  const key = countryToKey(country);
  let list = key ? NEARBY_BY_COUNTRY[key] : null;

  if (!list?.length) {
    const n = normalizeCountryKey(country);
    const fuzzy = Object.entries(NEARBY_BY_COUNTRY).find(
      ([k]) => n && (n.includes(k) || k.includes(n))
    );
    list = fuzzy ? fuzzy[1] : null;
  }

  if (!list?.length) {
    return FLAT_ALL_REGIONS[Math.floor(Math.random() * FLAT_ALL_REGIONS.length)];
  }

  if (lng != null && lat != null && !(lng === 0 && lat === 0)) {
    const scored = list
      .map((r) => ({ r, d: haversineKm(lng, lat, r.lng, r.lat) }))
      .sort((a, b) => a.d - b.d);
    const pool = scored.slice(0, Math.min(4, scored.length)).map((x) => x.r);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  return list[Math.floor(Math.random() * list.length)];
}

/** Several distinct nearby regions for one signup (variety without leaving country) */
export function pickNearbyRegionsForUser(location, count) {
  const country = location?.country;
  const lng = location?.coordinates?.[0];
  const lat = location?.coordinates?.[1];
  const key = countryToKey(country);
  let list = key ? [...(NEARBY_BY_COUNTRY[key] || [])] : [];

  if (!list.length) {
    const n = normalizeCountryKey(country);
    const fuzzy = Object.entries(NEARBY_BY_COUNTRY).find(
      ([k]) => n && (n.includes(k) || k.includes(n))
    );
    list = fuzzy ? [...fuzzy[1]] : [];
  }

  if (!list.length) {
    const out = [];
    for (let i = 0; i < count; i += 1) {
      out.push(FLAT_ALL_REGIONS[Math.floor(Math.random() * FLAT_ALL_REGIONS.length)]);
    }
    return out;
  }

  if (lng != null && lat != null && !(lng === 0 && lat === 0)) {
    list.sort(
      (a, b) => haversineKm(lng, lat, a.lng, a.lat) - haversineKm(lng, lat, b.lng, b.lat)
    );
  } else {
    list = [...list].sort(() => Math.random() - 0.5);
  }

  const out = [];
  const seen = new Set();
  for (const r of list) {
    if (out.length >= count) break;
    const sig = `${r.city}|${r.country}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(r);
  }
  while (out.length < count) {
    out.push(list[out.length % list.length]);
  }
  return out.slice(0, count);
}

export function pickRandomRegionGlobally() {
  return FLAT_ALL_REGIONS[Math.floor(Math.random() * FLAT_ALL_REGIONS.length)];
}

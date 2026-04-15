/**
 * Safe folder segment for `public/uploads/scraped/{slug}/`.
 */
export function slugifyCountry(country) {
  if (!country || typeof country !== 'string') return 'unknown';
  return country
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'unknown';
}

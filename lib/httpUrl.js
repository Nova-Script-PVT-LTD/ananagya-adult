/** Basic validation for server-side http(s) URLs (no DNS / private-IP checks). */
export function normalizeHttpUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!s) throw new Error('URL is required');
  let u;
  try {
    u = new URL(s);
  } catch {
    throw new Error('Invalid URL');
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') {
    throw new Error('Only http(s) URLs are allowed');
  }
  return u.href;
}

/**
 * Score a post for the home feed: interest overlap + location match + recency jitter.
 */
export function buildViewerTagSet(viewer) {
  const set = new Set();
  if (!viewer || typeof viewer !== 'object') return set;
  const add = (arr) => {
    if (!Array.isArray(arr)) return;
    for (const x of arr) {
      if (typeof x === 'string' && x.trim()) {
        set.add(x.toLowerCase().trim());
        set.add(slug(x));
      }
    }
  };
  add(viewer.turnOns);
  add(viewer.relationshipGoals);
  add(viewer.interests);
  add(viewer.interestedIn?.map(String));
  return set;
}

function slug(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function scorePostForViewer(post, viewer) {
  if (!post) return 0;
  const v = viewer && typeof viewer === 'object' ? viewer : {};
  const tags = new Set();
  if (Array.isArray(post.discoveryTags)) {
    for (const t of post.discoveryTags) {
      tags.add(String(t).toLowerCase());
      tags.add(slug(t));
    }
  }
  const viewerTags = buildViewerTagSet(v);

  let score = 0;
  for (const t of tags) {
    if (viewerTags.has(t)) score += 4;
  }

  const vc = v.location?.country?.toLowerCase?.() || '';
  const vcity = v.location?.city?.toLowerCase?.() || '';
  const pc = (post.feedRegionCountry || '').toLowerCase();
  const pcity = (post.feedRegionCity || '').toLowerCase();

  if (vc && pc && vc === pc) score += 3;
  if (vcity && pcity && vcity === pcity) score += 2;
  if (vc && pc && vc !== pc) score += 0.3; // light global variety

  // Synthetic community posts get tiny boost so new feeds aren’t empty
  if (post.author?.isSynthetic) score += 0.5;

  // Recency as tie-breaker (prefer newer within same score band)
  const ts = post.createdAt ? new Date(post.createdAt).getTime() : 0;
  score += ts / 1e13;

  // Small random jitter so ordering isn’t identical every request
  score += Math.random() * 0.15;

  return score;
}

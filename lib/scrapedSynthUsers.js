import Post from '@/models/Post';
import User from '@/models/User';
import { tagsFromUserProfile, randomIdPart, jitterCoords } from '@/lib/feedDataset';
import { pickNearbyRegionsForUser, pickRegionNearUser } from '@/lib/feedRegions';
import { displayNameForCountry } from '@/lib/localizedNames';

const SYNTH_GENDERS = ['male', 'female', 'non-binary', 'other'];

/**
 * @param {import('mongoose').Document} anchorUser — real member (for tags / interests)
 * @param {string[][]} chunks — each inner array is 5 local image paths: [avatar, g1, g2, post1, post2]
 * @param {string} pwd — bcrypt hash for synthetic accounts
 */
export async function insertScrapedSyntheticUsersAndPosts(anchorUser, chunks, pwd) {
  if (!chunks.length) return { users: 0, posts: 0 };

  const country = anchorUser.location?.country || '';
  const discoveryTags = tagsFromUserProfile(anchorUser);
  const countrySlug = country.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const regions = pickNearbyRegionsForUser(anchorUser.location, chunks.length);

  const userDocs = [];
  for (let i = 0; i < chunks.length; i += 1) {
    const paths = chunks[i];
    const region = regions[i] || pickRegionNearUser(anchorUser.location);
    const id = `${randomIdPart()}${Date.now().toString(36)}${i}`;
    const username = `m${id}`.slice(0, 28);
    const email = `sc${id}@seed.local`;
    const [glng, glat] = jitterCoords(region.lng, region.lat);
    const displayName = displayNameForCountry(country, `${id}-${i}`);

    userDocs.push({
      username,
      email,
      password: pwd,
      gender: SYNTH_GENDERS[Math.floor(Math.random() * SYNTH_GENDERS.length)],
      dateOfBirth: new Date(1990 + Math.floor(Math.random() * 15), Math.floor(Math.random() * 12), 15),
      interestedIn: ['male', 'female'],
      ageVerified: true,
      isSynthetic: true,
      seedSignature: `scrape-${id}`,
      discoveryTags: [...discoveryTags, countrySlug].filter(Boolean).slice(0, 10),
      displayName,
      profileHeadline: '',
      avatar: paths[0],
      photos: [
        { url: paths[1], publicId: '', isPrivate: false },
        { url: paths[2], publicId: '', isPrivate: false },
      ],
      location: {
        type: 'Point',
        coordinates: [glng, glat],
        city: region.city,
        country: region.country,
        countryCode: '',
        formattedAddress: [region.city, region.country].filter(Boolean).join(', '),
      },
      turnOns: Array.isArray(anchorUser.turnOns) ? anchorUser.turnOns.slice(0, 20) : [],
      relationshipGoals: Array.isArray(anchorUser.relationshipGoals)
        ? anchorUser.relationshipGoals.slice(0, 15)
        : [],
      interests: Array.isArray(anchorUser.interests) ? anchorUser.interests.slice(0, 20) : [],
      termsAcceptedAt: new Date(),
      isOnline: Math.random() > 0.35,
      profileComplete: true,
      lookingFor: '',
    });
  }

  let inserted = [];
  try {
    inserted = await User.insertMany(userDocs, { ordered: false });
  } catch (e) {
    inserted = e.insertedDocs || [];
  }
  if (!inserted.length) {
    for (const doc of userDocs) {
      try {
        inserted.push(await User.create(doc));
      } catch {
        /* skip duplicate username */
      }
    }
  }

  const postDocs = [];
  for (let i = 0; i < inserted.length; i += 1) {
    const u = inserted[i];
    const chunk = chunks[i];
    const region = regions[i] || pickRegionNearUser(anchorUser.location);
    postDocs.push({
      author: u._id,
      content: '',
      images: [{ url: chunk[3], publicId: chunk[3] }],
      visibility: 'public',
      discoveryTags,
      feedRegionCountry: region.country,
      feedRegionCity: region.city,
    });
    postDocs.push({
      author: u._id,
      content: '',
      images: [{ url: chunk[4], publicId: chunk[4] }],
      visibility: 'public',
      discoveryTags,
      feedRegionCountry: region.country,
      feedRegionCity: region.city,
    });
  }

  if (postDocs.length) {
    try {
      await Post.insertMany(postDocs, { ordered: false });
    } catch (e) {
      for (const pd of postDocs) {
        try {
          await Post.create(pd);
        } catch {
          /* skip */
        }
      }
    }
  }

  return { users: inserted.length, posts: postDocs.length };
}

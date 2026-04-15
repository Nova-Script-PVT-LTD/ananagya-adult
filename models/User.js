import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  displayName: { type: String, default: '' },
  bio: { type: String, default: '' },
  avatar: { type: String, default: '' },
  coverPhoto: { type: String, default: '' },
  gender: { type: String, enum: ['male', 'female', 'non-binary', 'other', 'couple'], required: true },
  interestedIn: [{ type: String, enum: ['male', 'female', 'non-binary', 'other', 'couple'] }],
  dateOfBirth: { type: Date, required: true },
  ageVerified: { type: Boolean, default: false },
  profileHeadline: { type: String, default: '' },
  agePreferenceMin: { type: Number, min: 18, max: 99, default: 18 },
  agePreferenceMax: { type: Number, min: 18, max: 99, default: 99 },
  /** Registration “turn ons” / preference tags */
  turnOns: [String],
  /** “I’m hoping to find…” relationship goals */
  relationshipGoals: [String],
  termsAcceptedAt: { type: Date },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    city: String,
    country: String,
    countryCode: { type: String, default: '' },
    placeId: { type: String, default: '' },
    formattedAddress: { type: String, default: '' },
  },
  photos: [{ url: String, publicId: String, isPrivate: { type: Boolean, default: false } }],
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isOnline: { type: Boolean, default: false },
  lastSeen: { type: Date, default: Date.now },
  isPremium: { type: Boolean, default: false },
  premiumExpiry: { type: Date },
  stripeCustomerId: { type: String },
  refreshToken: { type: String },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  profileComplete: { type: Boolean, default: false },
  lookingFor: { type: String, default: '' },
  interests: [String],
  /** Seeded “community” accounts for feed — not shown in discover */
  isSynthetic: { type: Boolean, default: false, index: true },
  /** Dedup key for synthetic profile tied to region + interest bucket */
  seedSignature: { type: String, default: '', sparse: true, index: true },
  /** Tags for feed matching (normalized slugs + categories) */
  discoveryTags: { type: [String], default: [] },
  /** Real users only: synthetic feed was generated once after signup */
  feedSeedCompletedAt: { type: Date },
  /** Interest-tagged burst posts (one-time) */
  feedInterestBurstAt: { type: Date },
}, { timestamps: true });

UserSchema.index({ location: '2dsphere' });

export default mongoose.models.User || mongoose.model('User', UserSchema);

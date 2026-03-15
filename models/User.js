import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  displayName: { type: String, default: '' },
  bio: { type: String, default: '' },
  avatar: { type: String, default: '' },
  coverPhoto: { type: String, default: '' },
  gender: { type: String, enum: ['male', 'female', 'non-binary', 'other'], required: true },
  interestedIn: [{ type: String, enum: ['male', 'female', 'non-binary', 'other'] }],
  dateOfBirth: { type: Date, required: true },
  ageVerified: { type: Boolean, default: false },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    city: String,
    country: String,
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
}, { timestamps: true });

UserSchema.index({ location: '2dsphere' });

export default mongoose.models.User || mongoose.model('User', UserSchema);

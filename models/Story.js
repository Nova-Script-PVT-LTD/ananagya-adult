import mongoose from 'mongoose';

const StorySchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  media: { url: String, type: { type: String, enum: ['image', 'text'], default: 'image' } },
  caption: { type: String, default: '' },
  bgColor: { type: String, default: 'from-rose-500 to-pink-600' },
  viewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) },
}, { timestamps: true });

// Auto-expire after 24h
StorySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.Story || mongoose.model('Story', StorySchema);

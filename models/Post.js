import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, default: '' },
  images: [{ url: String, publicId: String }],
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
  visibility: { type: String, enum: ['public', 'followers', 'private'], default: 'public' },
  isAdult: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.models.Post || mongoose.model('Post', PostSchema);

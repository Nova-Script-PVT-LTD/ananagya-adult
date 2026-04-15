import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema({
  reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  text: { type: String, default: '', maxlength: 2000 },
}, { timestamps: true });

ReviewSchema.index({ reviewee: 1, reviewer: 1 }, { unique: true });

export default mongoose.models.Review || mongoose.model('Review', ReviewSchema);

import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IReviewDocument extends Document {
  missionId: mongoose.Types.ObjectId;
  reviewerId: mongoose.Types.ObjectId;
  revieweeId: mongoose.Types.ObjectId;
  reviewerRole: 'seeker' | 'skillee';
  dimensions: Record<string, number>;
  text: string;
  photos: string[];
  showcasePhotoUrl?: string;
  showcaseApproved: boolean;
  reply?: string;
  repliedAt?: Date;
  isFlagged: boolean;
  flagReason?: string;
  isVerified: boolean;
  sentimentScore?: number;
  isSuspect: boolean;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReviewDocument>(
  {
    missionId: { type: Schema.Types.ObjectId, ref: 'Mission', required: true, index: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    revieweeId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reviewerRole: { type: String, enum: ['seeker', 'skillee'], required: true },
    dimensions: { type: Schema.Types.Mixed, required: true },
    text: { type: String, required: true, minlength: 20, maxlength: 500 },
    photos: [String],
    showcasePhotoUrl: String,
    showcaseApproved: { type: Boolean, default: false },
    reply: { type: String, maxlength: 300 },
    repliedAt: Date,
    isFlagged: { type: Boolean, default: false },
    flagReason: String,
    isVerified: { type: Boolean, default: true },
    sentimentScore: { type: Number, min: -1, max: 1 },
    isSuspect: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ReviewSchema.index({ revieweeId: 1, createdAt: -1 });
ReviewSchema.index({ missionId: 1, reviewerId: 1 }, { unique: true });

export const ReviewModel: Model<IReviewDocument> = mongoose.model<IReviewDocument>('Review', ReviewSchema);

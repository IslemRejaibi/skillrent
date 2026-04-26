import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISkillLegacyDocument extends Document {
  mentorId: mongoose.Types.ObjectId;
  category: string;
  title: string;
  description: string;
  durationWeeks: number;
  price: number;
  currency: string;
  maxApprentices: number;
  enrollments: {
    apprenticeId: mongoose.Types.ObjectId;
    enrolledAt: Date;
    completedAt?: Date;
    progressPct: number;
    milestones: { order: number; title: string; description: string; isCompleted: boolean; completedAt?: Date }[];
    currentMissionsCount: number;
    mentorEarningsFromApprentice: number;
  }[];
  status: string;
  revenueSharePct: number;
  revenueShareMonths: number;
  totalPassiveEarnings: number;
  rating?: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const SkillLegacySchema = new Schema<ISkillLegacyDocument>(
  {
    mentorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, required: true },
    title: { type: String, required: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 2000 },
    durationWeeks: { type: Number, required: true, min: 4, max: 12 },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    maxApprentices: { type: Number, default: 5, max: 5 },
    enrollments: [{
      apprenticeId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      enrolledAt: { type: Date, default: Date.now },
      completedAt: Date,
      progressPct: { type: Number, default: 0, min: 0, max: 100 },
      milestones: [{ order: Number, title: String, description: String, isCompleted: Boolean, completedAt: Date }],
      currentMissionsCount: { type: Number, default: 0 },
      mentorEarningsFromApprentice: { type: Number, default: 0 },
    }],
    status: { type: String, enum: ['draft', 'active', 'completed', 'suspended'], default: 'draft' },
    revenueSharePct: { type: Number, default: 8, min: 0, max: 20 },
    revenueShareMonths: { type: Number, default: 6, min: 3, max: 12 },
    totalPassiveEarnings: { type: Number, default: 0 },
    rating: { type: Number, min: 1, max: 5 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SkillLegacyModel: Model<ISkillLegacyDocument> = mongoose.model<ISkillLegacyDocument>('SkillLegacy', SkillLegacySchema);

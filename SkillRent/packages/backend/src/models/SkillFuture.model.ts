import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISkillFutureDocument extends Document {
  type: string;
  seekerId?: mongoose.Types.ObjectId;
  skilleeId?: mongoose.Types.ObjectId;
  category: string;
  description: string;
  scheduledDate: Date;
  durationHours: number;
  priceLocked: number;
  currency: string;
  discountPct: number;
  status: string;
  contractPdfUrl?: string;
  rescheduledOnce: boolean;
  cancellationDeadline: Date;
  stripePaymentIntentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SkillFutureSchema = new Schema<ISkillFutureDocument>(
  {
    type: { type: String, enum: ['seeker_request', 'skillee_slot'], required: true },
    seekerId: { type: Schema.Types.ObjectId, ref: 'User' },
    skilleeId: { type: Schema.Types.ObjectId, ref: 'User' },
    category: { type: String, required: true },
    description: { type: String, required: true, maxlength: 1000 },
    scheduledDate: { type: Date, required: true },
    durationHours: { type: Number, required: true, min: 0.5 },
    priceLocked: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    discountPct: { type: Number, default: 0, min: 0, max: 30 },
    status: { type: String, enum: ['open', 'booked', 'completed', 'cancelled', 'rescheduled'], default: 'open' },
    contractPdfUrl: String,
    rescheduledOnce: { type: Boolean, default: false },
    cancellationDeadline: { type: Date, required: true },
    stripePaymentIntentId: String,
  },
  { timestamps: true }
);

SkillFutureSchema.index({ skilleeId: 1, scheduledDate: 1 });
SkillFutureSchema.index({ status: 1, scheduledDate: 1 });

export const SkillFutureModel: Model<ISkillFutureDocument> = mongoose.model<ISkillFutureDocument>('SkillFuture', SkillFutureSchema);

import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISkillStreamDocument extends Document {
  skilleeId: mongoose.Types.ObjectId;
  title: string;
  category: string;
  status: string;
  viewerCount: number;
  peakViewerCount: number;
  totalTips: number;
  streamUrl?: string;
  replayUrl?: string;
  thumbnailUrl?: string;
  highlights: { timestamp: number; description: string; clipUrl: string }[];
  engagementScore: number;
  startedAt: Date;
  endedAt?: Date;
  duration?: number;
  createdAt: Date;
}

const SkillStreamSchema = new Schema<ISkillStreamDocument>(
  {
    skilleeId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 100 },
    category: { type: String, required: true },
    status: { type: String, enum: ['live', 'ended', 'archived'], default: 'live' },
    viewerCount: { type: Number, default: 0 },
    peakViewerCount: { type: Number, default: 0 },
    totalTips: { type: Number, default: 0 },
    streamUrl: String,
    replayUrl: String,
    thumbnailUrl: String,
    highlights: [{ timestamp: Number, description: String, clipUrl: String }],
    engagementScore: { type: Number, default: 0 },
    startedAt: { type: Date, default: Date.now },
    endedAt: Date,
    duration: Number,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

SkillStreamSchema.index({ status: 1, startedAt: -1 });

export const SkillStreamModel: Model<ISkillStreamDocument> = mongoose.model<ISkillStreamDocument>('SkillStream', SkillStreamSchema);

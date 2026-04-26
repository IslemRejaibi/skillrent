import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IChallengeDocument extends Document {
  title: string;
  description: string;
  category: string;
  type: string;
  startDate: Date;
  submissionDeadline: Date;
  voteDeadline: Date;
  endDate: Date;
  submissions: {
    _id: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    mediaUrl: string;
    description?: string;
    votes: { userId: mongoose.Types.ObjectId; weight: number }[];
    voteWeight: number;
    createdAt: Date;
  }[];
  winnerId?: mongoose.Types.ObjectId;
  sponsorId?: mongoose.Types.ObjectId;
  sponsorName?: string;
  prize: { skillCoins: number; badge?: string; featuredDays?: number; customPrize?: string };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ChallengeSchema = new Schema<IChallengeDocument>(
  {
    title: { type: String, required: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 1000 },
    category: { type: String, required: true },
    type: { type: String, enum: ['solo', 'collab', 'live'], default: 'solo' },
    startDate: { type: Date, required: true },
    submissionDeadline: { type: Date, required: true },
    voteDeadline: { type: Date, required: true },
    endDate: { type: Date, required: true },
    submissions: [{
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      mediaUrl: { type: String, required: true },
      description: String,
      votes: [{ userId: { type: Schema.Types.ObjectId, ref: 'User' }, weight: { type: Number, default: 1 } }],
      voteWeight: { type: Number, default: 0 },
      createdAt: { type: Date, default: Date.now },
    }],
    winnerId: { type: Schema.Types.ObjectId, ref: 'User' },
    sponsorId: { type: Schema.Types.ObjectId, ref: 'User' },
    sponsorName: String,
    prize: {
      skillCoins: { type: Number, default: 500 },
      badge: String,
      featuredDays: Number,
      customPrize: String,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ChallengeSchema.index({ isActive: 1, endDate: 1 });

export const ChallengeModel: Model<IChallengeDocument> = mongoose.model<IChallengeDocument>('Challenge', ChallengeSchema);

import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAchievementDocument extends Document {
  userId: mongoose.Types.ObjectId;
  type: string;
  metadata?: Record<string, unknown>;
  earnedAt: Date;
}

export interface IQuestDocument extends Document {
  title: string;
  description: string;
  type: string;
  requirement: { action: string; count: number; category?: string };
  reward: { skillCoins: number; timeCoins?: number; achievementType?: string };
  season?: string;
  isActive: boolean;
  expiresAt?: Date;
}

export interface IUserQuestDocument extends Document {
  userId: mongoose.Types.ObjectId;
  questId: mongoose.Types.ObjectId;
  progress: number;
  isCompleted: boolean;
  completedAt?: Date;
  assignedAt: Date;
}

const AchievementSchema = new Schema<IAchievementDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, required: true },
    metadata: Schema.Types.Mixed,
    earnedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

AchievementSchema.index({ userId: 1, type: 1 }, { unique: true });

const QuestSchema = new Schema<IQuestDocument>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: { type: String, enum: ['daily', 'weekly', 'seasonal'], default: 'daily' },
    requirement: { action: String, count: Number, category: String },
    reward: { skillCoins: { type: Number, default: 50 }, timeCoins: Number, achievementType: String },
    season: String,
    isActive: { type: Boolean, default: true },
    expiresAt: Date,
  },
  { timestamps: true }
);

const UserQuestSchema = new Schema<IUserQuestDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    questId: { type: Schema.Types.ObjectId, ref: 'Quest', required: true },
    progress: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false },
    completedAt: Date,
    assignedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

UserQuestSchema.index({ userId: 1, questId: 1, assignedAt: -1 });

export const AchievementModel: Model<IAchievementDocument> = mongoose.model<IAchievementDocument>('Achievement', AchievementSchema);
export const QuestModel: Model<IQuestDocument> = mongoose.model<IQuestDocument>('Quest', QuestSchema);
export const UserQuestModel: Model<IUserQuestDocument> = mongoose.model<IUserQuestDocument>('UserQuest', UserQuestSchema);

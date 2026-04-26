import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMissionDocument extends Document {
  seekerId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: string;
  urgency: string;
  missionType: string;
  budget: {
    amount: number;
    currency: string;
    type: string;
    surgeMultiplier: number;
    effectiveAmount: number;
  };
  location: {
    address?: string;
    coordinates: { type: string; coordinates: [number, number] };
    isRemote: boolean;
  };
  status: string;
  acceptedBy?: mongoose.Types.ObjectId;
  squadRequirements?: {
    category: string;
    description: string;
    assignedSkillee?: mongoose.Types.ObjectId;
    isConfirmed: boolean;
  }[];
  squadMembers?: mongoose.Types.ObjectId[];
  expiresAt: Date;
  viewCount: number;
  viewerCount: number;
  isFlash: boolean;
  isSwap: boolean;
  swapOffer?: { skillOffered: string; estimatedHours: number; timeCoins?: number };
  isSurge: boolean;
  surgeMultiplier?: number;
  photoUrl?: string;
  aiAnalysis?: {
    suggestedCategory: string;
    extractedBudget?: number;
    suggestedUrgency: string;
    isSquadRecommended: boolean;
    matchedSkilleeIds: mongoose.Types.ObjectId[];
  };
  ecoScore?: number;
  isSolidarity: boolean;
  flashRelayedBy?: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const MissionSchema = new Schema<IMissionDocument>(
  {
    seekerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 2000 },
    category: { type: String, required: true, index: true },
    urgency: { type: String, enum: ['urgent', 'today', 'week', 'planned'], default: 'today' },
    missionType: {
      type: String,
      enum: ['standard', 'squad', 'swap', 'flash', 'future', 'legacy'],
      default: 'standard',
    },
    budget: {
      amount: { type: Number, required: true, min: 0 },
      currency: { type: String, default: 'USD' },
      type: { type: String, enum: ['fixed', 'hourly'], default: 'fixed' },
      surgeMultiplier: { type: Number, default: 1.0 },
      effectiveAmount: { type: Number, required: true },
    },
    location: {
      address: String,
      coordinates: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: [0, 0] },
      },
      isRemote: { type: Boolean, default: false },
    },
    status: {
      type: String,
      enum: ['open', 'matched', 'inProgress', 'completed', 'cancelled', 'expired'],
      default: 'open',
      index: true,
    },
    acceptedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    squadRequirements: [{
      category: String,
      description: String,
      assignedSkillee: { type: Schema.Types.ObjectId, ref: 'User' },
      isConfirmed: { type: Boolean, default: false },
    }],
    squadMembers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    expiresAt: { type: Date, required: true, index: true },
    viewCount: { type: Number, default: 0 },
    viewerCount: { type: Number, default: 0 },
    isFlash: { type: Boolean, default: false },
    isSwap: { type: Boolean, default: false },
    swapOffer: {
      skillOffered: String,
      estimatedHours: Number,
      timeCoins: Number,
    },
    isSurge: { type: Boolean, default: false },
    surgeMultiplier: { type: Number, default: 1.0 },
    photoUrl: String,
    aiAnalysis: {
      suggestedCategory: String,
      extractedBudget: Number,
      suggestedUrgency: String,
      isSquadRecommended: Boolean,
      matchedSkilleeIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    },
    ecoScore: Number,
    isSolidarity: { type: Boolean, default: false },
    flashRelayedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

MissionSchema.index({ 'location.coordinates': '2dsphere' });
MissionSchema.index({ status: 1, expiresAt: 1 });
MissionSchema.index({ seekerId: 1, createdAt: -1 });
MissionSchema.index({ category: 1, status: 1, urgency: 1 });
MissionSchema.index({ title: 'text', description: 'text' });

export const MissionModel: Model<IMissionDocument> = mongoose.model<IMissionDocument>('Mission', MissionSchema);

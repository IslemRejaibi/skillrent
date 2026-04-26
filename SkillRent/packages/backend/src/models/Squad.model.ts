import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISquadDocument extends Document {
  missionId: mongoose.Types.ObjectId;
  seekerId: mongoose.Types.ObjectId;
  members: {
    userId: mongoose.Types.ObjectId;
    category: string;
    status: string;
    subtaskStatus: string;
    subtaskDescription?: string;
    earnings?: number;
  }[];
  status: string;
  totalBudget: number;
  currency: string;
  roomId: string;
  savedBySeeker: boolean;
  squadTrustScore: number;
  createdAt: Date;
  updatedAt: Date;
}

const SquadSchema = new Schema<ISquadDocument>(
  {
    missionId: { type: Schema.Types.ObjectId, ref: 'Mission', required: true, index: true },
    seekerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      category: { type: String, required: true },
      status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
      subtaskStatus: { type: String, enum: ['notStarted', 'inProgress', 'done'], default: 'notStarted' },
      subtaskDescription: String,
      earnings: Number,
    }],
    status: { type: String, enum: ['forming', 'active', 'completed', 'cancelled'], default: 'forming' },
    totalBudget: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    roomId: { type: String, required: true, unique: true },
    savedBySeeker: { type: Boolean, default: false },
    squadTrustScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SquadModel: Model<ISquadDocument> = mongoose.model<ISquadDocument>('Squad', SquadSchema);

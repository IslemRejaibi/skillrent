import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IConversationDocument extends Document {
  participants: mongoose.Types.ObjectId[];
  missionId?: mongoose.Types.ObjectId;
  squadId?: mongoose.Types.ObjectId;
  lastMessage?: {
    content: string;
    senderId: mongoose.Types.ObjectId;
    type: string;
    createdAt: Date;
  };
  unreadCount: { userId: mongoose.Types.ObjectId; count: number }[];
  isActive: boolean;
  isConfidential: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<IConversationDocument>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
    missionId: { type: Schema.Types.ObjectId, ref: 'Mission' },
    squadId: { type: Schema.Types.ObjectId, ref: 'Squad' },
    lastMessage: {
      content: String,
      senderId: { type: Schema.Types.ObjectId, ref: 'User' },
      type: String,
      createdAt: Date,
    },
    unreadCount: [{ userId: { type: Schema.Types.ObjectId, ref: 'User' }, count: { type: Number, default: 0 } }],
    isActive: { type: Boolean, default: true },
    isConfidential: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ConversationSchema.index({ participants: 1 });
ConversationSchema.index({ missionId: 1 });

export const ConversationModel: Model<IConversationDocument> = mongoose.model<IConversationDocument>('Conversation', ConversationSchema);

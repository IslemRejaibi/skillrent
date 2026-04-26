import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMessageDocument extends Document {
  conversationId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  content: string;
  type: string;
  mediaUrl?: string;
  location?: { lat: number; lng: number; address?: string };
  missionCardId?: mongoose.Types.ObjectId;
  quoteData?: { service: string; price: number; currency: string; description: string; estimatedHours?: number };
  audioDuration?: number;
  transcription?: string;
  reactions: { userId: mongoose.Types.ObjectId; reaction: string }[];
  readBy: { userId: mongoose.Types.ObjectId; readAt: Date }[];
  isConfidential: boolean;
  isTranslated: boolean;
  originalContent?: string;
  translatedContent?: string;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessageDocument>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 4000 },
    type: { type: String, enum: ['text', 'image', 'location', 'missionCard', 'quote', 'voice'], default: 'text' },
    mediaUrl: String,
    location: { lat: Number, lng: Number, address: String },
    missionCardId: { type: Schema.Types.ObjectId, ref: 'Mission' },
    quoteData: { service: String, price: Number, currency: String, description: String, estimatedHours: Number },
    audioDuration: Number,
    transcription: String,
    reactions: [{ userId: { type: Schema.Types.ObjectId, ref: 'User' }, reaction: String }],
    readBy: [{ userId: { type: Schema.Types.ObjectId, ref: 'User' }, readAt: Date }],
    isConfidential: { type: Boolean, default: false },
    isTranslated: { type: Boolean, default: false },
    originalContent: String,
    translatedContent: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

MessageSchema.index({ conversationId: 1, createdAt: -1 });

export const MessageModel: Model<IMessageDocument> = mongoose.model<IMessageDocument>('Message', MessageSchema);

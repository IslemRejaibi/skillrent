import mongoose, { Schema, Document, Model } from 'mongoose';

export interface INotificationDocument extends Document {
  userId: mongoose.Types.ObjectId;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  imageUrl?: string;
  isRead: boolean;
  isDelivered: boolean;
  scheduledFor?: Date;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotificationDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true, maxlength: 100 },
    body: { type: String, required: true, maxlength: 300 },
    data: Schema.Types.Mixed,
    imageUrl: String,
    isRead: { type: Boolean, default: false },
    isDelivered: { type: Boolean, default: false },
    scheduledFor: Date,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ scheduledFor: 1 }, { sparse: true });

export const NotificationModel: Model<INotificationDocument> = mongoose.model<INotificationDocument>('Notification', NotificationSchema);

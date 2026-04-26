import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICertificationDocument extends Document {
  title: string;
  category: string;
  description: string;
  questions: {
    _id: mongoose.Types.ObjectId;
    text: string;
    options: string[];
    correctIndex: number;
    explanation?: string;
  }[];
  createdBy: mongoose.Types.ObjectId;
  approvedBy: mongoose.Types.ObjectId[];
  passMark: number;
  isActive: boolean;
  attemptCount: number;
  passCount: number;
  microCourseUrl?: string;
  microCourseType?: string;
  liveCertEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserCertificationDocument extends Document {
  userId: mongoose.Types.ObjectId;
  certificationId: mongoose.Types.ObjectId;
  score: number;
  passed: boolean;
  attemptCount: number;
  lastAttemptAt: Date;
  passedAt?: Date;
  certificatePdfUrl?: string;
  addedToPassport: boolean;
  createdAt: Date;
}

const CertificationSchema = new Schema<ICertificationDocument>(
  {
    title: { type: String, required: true, maxlength: 100 },
    category: { type: String, required: true },
    description: { type: String, required: true, maxlength: 500 },
    questions: [{
      text: { type: String, required: true },
      options: [{ type: String, required: true }],
      correctIndex: { type: Number, required: true },
      explanation: String,
    }],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    approvedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    passMark: { type: Number, default: 80 },
    isActive: { type: Boolean, default: false },
    attemptCount: { type: Number, default: 0 },
    passCount: { type: Number, default: 0 },
    microCourseUrl: String,
    microCourseType: { type: String, enum: ['video', 'text'] },
    liveCertEnabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const UserCertificationSchema = new Schema<IUserCertificationDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    certificationId: { type: Schema.Types.ObjectId, ref: 'Certification', required: true },
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    attemptCount: { type: Number, default: 1 },
    lastAttemptAt: { type: Date, default: Date.now },
    passedAt: Date,
    certificatePdfUrl: String,
    addedToPassport: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

UserCertificationSchema.index({ userId: 1, certificationId: 1 });

export const CertificationModel: Model<ICertificationDocument> = mongoose.model<ICertificationDocument>('Certification', CertificationSchema);
export const UserCertificationModel: Model<IUserCertificationDocument> = mongoose.model<IUserCertificationDocument>('UserCertification', UserCertificationSchema);

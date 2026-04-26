import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITransactionDocument extends Document {
  userId: mongoose.Types.ObjectId;
  type: string;
  amount: number;
  currency: string;
  skillCoins?: number;
  timeCoins?: number;
  stripePaymentIntentId?: string;
  stripeTransferId?: string;
  missionId?: mongoose.Types.ObjectId;
  squadId?: mongoose.Types.ObjectId;
  streamId?: mongoose.Types.ObjectId;
  legacyProgramId?: mongoose.Types.ObjectId;
  status: string;
  note?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransactionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'earning', 'payment', 'tip', 'coinPurchase', 'coinSpend', 'payout',
        'escrowHold', 'escrowRelease', 'escrowRefund', 'legacyRevenue',
        'surgeBonus', 'solidarityDonation', 'streamTip',
      ],
      required: true,
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    skillCoins: Number,
    timeCoins: Number,
    stripePaymentIntentId: { type: String },
    stripeTransferId: String,
    missionId: { type: Schema.Types.ObjectId, ref: 'Mission' },
    squadId: { type: Schema.Types.ObjectId, ref: 'Squad' },
    streamId: { type: Schema.Types.ObjectId, ref: 'SkillStream' },
    legacyProgramId: { type: Schema.Types.ObjectId, ref: 'SkillLegacy' },
    status: { type: String, enum: ['pending', 'held', 'released', 'refunded', 'failed'], default: 'pending' },
    note: String,
    metadata: Schema.Types.Mixed,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

TransactionSchema.index({ userId: 1, createdAt: -1 });
TransactionSchema.index({ stripePaymentIntentId: 1 }, { sparse: true });

export const TransactionModel: Model<ITransactionDocument> = mongoose.model<ITransactionDocument>('Transaction', TransactionSchema);

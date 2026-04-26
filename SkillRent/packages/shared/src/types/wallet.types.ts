export type TransactionType =
  | 'earning'
  | 'payment'
  | 'tip'
  | 'coinPurchase'
  | 'coinSpend'
  | 'payout'
  | 'escrowHold'
  | 'escrowRelease'
  | 'escrowRefund'
  | 'legacyRevenue'
  | 'surgeBonus'
  | 'solidarityDonation'
  | 'streamTip';

export type TransactionStatus = 'pending' | 'held' | 'released' | 'refunded' | 'failed';

export interface ITransaction {
  _id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  skillCoins?: number;
  timeCoins?: number;
  stripePaymentIntentId?: string;
  missionId?: string;
  squadId?: string;
  streamId?: string;
  legacyProgramId?: string;
  status: TransactionStatus;
  note?: string;
  createdAt: string;
}

export interface WalletBalance {
  availableBalance: number;
  heldBalance: number;
  totalEarnings: number;
  skillCoins: number;
  timeCoins: number;
  currency: string;
}

export interface EarningsStats {
  weekly: { date: string; amount: number }[];
  monthly: { month: string; amount: number }[];
  byCategory: { category: string; amount: number }[];
  monthlyGoal?: number;
  monthlyProgress: number;
  legacyRevenue: number;
  streamRevenue: number;
  projectedNextMonth?: number;
}

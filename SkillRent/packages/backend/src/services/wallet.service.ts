import { stripe } from '../config/stripe';
import { TransactionModel } from '../models/Transaction.model';
import { UserModel } from '../models/User.model';
import { AppError } from '../utils/AppError';

export const walletService = {
  async getBalance(userId: string): Promise<{
    availableBalance: number;
    heldBalance: number;
    totalEarnings: number;
    skillCoins: number;
    timeCoins: number;
    currency: string;
  }> {
    const [user, held] = await Promise.all([
      UserModel.findById(userId).select('skillCoins timeCoins stats').lean(),
      TransactionModel.find({ userId, status: 'held' }).lean(),
    ]);
    if (!user) throw new AppError('User not found', 404);

    const heldBalance = held.reduce((s, t) => s + t.amount, 0);
    return {
      availableBalance: user.stats.totalEarnings - heldBalance,
      heldBalance,
      totalEarnings: user.stats.totalEarnings,
      skillCoins: user.skillCoins,
      timeCoins: user.timeCoins,
      currency: 'USD',
    };
  },

  async getEarningsStats(userId: string): Promise<Record<string, unknown>> {
    const [weekly, monthly, byCategory] = await Promise.all([
      TransactionModel.aggregate([
        { $match: { userId, type: 'earning', status: 'released', createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, amount: { $sum: '$amount' } } },
        { $sort: { _id: 1 } },
      ]),
      TransactionModel.aggregate([
        { $match: { userId, type: 'earning', status: 'released', createdAt: { $gte: new Date(Date.now() - 12 * 30 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, amount: { $sum: '$amount' } } },
        { $sort: { _id: 1 } },
      ]),
      TransactionModel.aggregate([
        { $match: { userId, type: 'earning', status: 'released' } },
        { $lookup: { from: 'missions', localField: 'missionId', foreignField: '_id', as: 'mission' } },
        { $unwind: '$mission' },
        { $group: { _id: '$mission.category', amount: { $sum: '$amount' } } },
      ]),
    ]);

    const user = await UserModel.findById(userId).select('monthlyGoal stats');
    const monthlyTotal = monthly.slice(-1)[0]?.amount || 0;

    return {
      weekly: weekly.map((w) => ({ date: w._id, amount: w.amount })),
      monthly: monthly.map((m) => ({ month: m._id, amount: m.amount })),
      byCategory: byCategory.map((b) => ({ category: b._id, amount: b.amount })),
      monthlyGoal: user?.monthlyGoal || 0,
      monthlyProgress: user?.monthlyGoal ? Math.min((monthlyTotal / user.monthlyGoal) * 100, 100) : 0,
      legacyRevenue: 0,
      streamRevenue: 0,
    };
  },

  async createPaymentIntent(
    amount: number,
    currency: string,
    seekerId: string,
    missionId: string
  ): Promise<{ clientSecret: string; paymentIntentId: string }> {
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: currency.toLowerCase(),
      metadata: { seekerId, missionId },
      capture_method: 'manual',
    });

    await TransactionModel.create({
      userId: seekerId,
      type: 'escrowHold',
      amount,
      currency,
      stripePaymentIntentId: intent.id,
      missionId,
      status: 'pending',
    });

    return { clientSecret: intent.client_secret!, paymentIntentId: intent.id };
  },

  async releaseFunds(missionId: string, skilleeId: string, amount: number): Promise<void> {
    await TransactionModel.create({ userId: skilleeId, type: 'earning', amount, currency: 'USD', missionId, status: 'released' });
    await UserModel.findByIdAndUpdate(skilleeId, { $inc: { 'stats.totalEarnings': amount } });
  },

  async processTip(fromUserId: string, toUserId: string, amount: number, missionId: string): Promise<void> {
    await TransactionModel.create({ userId: toUserId, type: 'tip', amount, currency: 'USD', missionId, status: 'released' });
    await UserModel.findByIdAndUpdate(toUserId, { $inc: { 'stats.totalEarnings': amount } });
  },

  async getTransactions(userId: string, page = 1, limit = 20, type?: string): Promise<unknown[]> {
    const query: Record<string, unknown> = { userId };
    if (type) query.type = type;
    return TransactionModel.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean();
  },
};

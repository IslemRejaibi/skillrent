import { Response } from 'express';
import { walletService } from '../services/wallet.service';
import { catchAsync } from '../utils/catchAsync';
import { AuthRequest } from '../middleware/auth.middleware';

export const walletController = {
  getBalance: catchAsync(async (req: AuthRequest, res: Response) => {
    const balance = await walletService.getBalance(req.user!.id);
    res.json({ success: true, data: balance });
  }),

  getTransactions: catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit, type } = req.query;
    const transactions = await walletService.getTransactions(req.user!.id, Number(page) || 1, Number(limit) || 20, type as string);
    res.json({ success: true, data: transactions });
  }),

  getEarningsStats: catchAsync(async (req: AuthRequest, res: Response) => {
    const stats = await walletService.getEarningsStats(req.user!.id);
    res.json({ success: true, data: stats });
  }),

  createPaymentIntent: catchAsync(async (req: AuthRequest, res: Response) => {
    const { amount, currency, missionId } = req.body;
    const result = await walletService.createPaymentIntent(amount, currency || 'USD', req.user!.id, missionId);
    res.json({ success: true, data: result });
  }),

  processTip: catchAsync(async (req: AuthRequest, res: Response) => {
    const { toUserId, amount, missionId } = req.body;
    await walletService.processTip(req.user!.id, toUserId, amount, missionId);
    res.json({ success: true });
  }),

  requestPayout: catchAsync(async (req: AuthRequest, res: Response) => {
    // Stripe Connect payout logic placeholder
    res.json({ success: true, message: 'Payout requested' });
  }),
};

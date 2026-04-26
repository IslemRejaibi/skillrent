import { Request, Response } from 'express';
import { UserModel } from '../models/User.model';
import { MissionModel } from '../models/Mission.model';
import { ReviewModel } from '../models/Review.model';
import { TransactionModel } from '../models/Transaction.model';
import { ChallengeModel } from '../models/Challenge.model';
import { CertificationModel } from '../models/Certification.model';
import { catchAsync } from '../utils/catchAsync';

export const adminController = {
  getStats: catchAsync(async (_req: Request, res: Response) => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const [dau, totalUsers, missionsToday, missionsCompleted, revenue, newSignups] = await Promise.all([
      UserModel.countDocuments({ 'stats.lastActiveDate': { $gte: today } }),
      UserModel.countDocuments(),
      MissionModel.countDocuments({ createdAt: { $gte: today } }),
      MissionModel.countDocuments({ status: 'completed' }),
      TransactionModel.aggregate([{ $match: { type: 'payment', status: 'released' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      UserModel.countDocuments({ createdAt: { $gte: today } }),
    ]);
    res.json({ success: true, data: { dau, totalUsers, missionsToday, missionsCompleted, revenue: revenue[0]?.total || 0, newSignups } });
  }),

  getUsers: catchAsync(async (req: Request, res: Response) => {
    const { q, page, limit } = req.query;
    const query = q ? { $text: { $search: String(q) } } : {};
    const [users, total] = await Promise.all([
      UserModel.find(query).select('-passwordHash -emailVerificationToken -passwordResetToken').sort({ createdAt: -1 }).skip((Number(page) - 1 || 0) * (Number(limit) || 20)).limit(Number(limit) || 20),
      UserModel.countDocuments(query),
    ]);
    res.json({ success: true, data: users, pagination: { total, page: Number(page) || 1, limit: Number(limit) || 20 } });
  }),

  updateUser: catchAsync(async (req: Request, res: Response) => {
    const { isSuspended, suspensionReason, isVerified, role } = req.body;
    const user = await UserModel.findByIdAndUpdate(
      req.params.id,
      { ...(isSuspended !== undefined && { isSuspended }), ...(suspensionReason && { suspensionReason }), ...(isVerified !== undefined && { isVerified }), ...(role && { role }) },
      { new: true }
    );
    res.json({ success: true, data: user });
  }),

  getFlaggedMissions: catchAsync(async (_req: Request, res: Response) => {
    const missions = await MissionModel.find({ status: 'open', viewCount: { $gt: 100 } }).populate('seekerId', 'username email').sort({ viewCount: -1 }).limit(50);
    res.json({ success: true, data: missions });
  }),

  getFlaggedReviews: catchAsync(async (_req: Request, res: Response) => {
    const reviews = await ReviewModel.find({ $or: [{ isFlagged: true }, { isSuspect: true }] })
      .populate('reviewerId', 'username')
      .populate('revieweeId', 'username')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  }),

  manageChallenges: catchAsync(async (req: Request, res: Response) => {
    const { action, challengeId, winnerId } = req.body;
    if (action === 'create') {
      const challenge = await ChallengeModel.create(req.body.challenge);
      res.status(201).json({ success: true, data: challenge });
    } else if (action === 'close' && challengeId) {
      await ChallengeModel.findByIdAndUpdate(challengeId, { isActive: false, winnerId });
      res.json({ success: true });
    } else {
      res.json({ success: true });
    }
  }),

  manageCertifications: catchAsync(async (req: Request, res: Response) => {
    const { action, certId } = req.body;
    if (action === 'approve') {
      await CertificationModel.findByIdAndUpdate(certId, { isActive: true, $push: { approvedBy: req.params.id } });
    } else if (action === 'reject') {
      await CertificationModel.findByIdAndUpdate(certId, { isActive: false });
    }
    res.json({ success: true });
  }),
};

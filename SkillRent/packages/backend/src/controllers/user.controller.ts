import { Response } from 'express';
import { UserModel } from '../models/User.model';
import { ReviewModel } from '../models/Review.model';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import { AuthRequest } from '../middleware/auth.middleware';
import { uploadToCloudinary } from '../config/cloudinary';
import { skillDnaService } from '../services/skillDna.service';

export const userController = {
  getPublicProfile: catchAsync(async (req: AuthRequest, res: Response) => {
    const user = await UserModel.findOne({ username: req.params.username }).select(
      '-passwordHash -googleId -appleId -emailVerificationToken -passwordResetToken -fcmToken -webPushSubscription -loginAttempts -lockUntil'
    );
    if (!user || user.isSuspended) throw new AppError('User not found', 404);
    res.json({ success: true, data: user });
  }),

  getMe: catchAsync(async (req: AuthRequest, res: Response) => {
    const user = await UserModel.findById(req.user!.id).select('-passwordHash -emailVerificationToken -passwordResetToken -loginAttempts -lockUntil');
    if (!user) throw new AppError('User not found', 404);
    res.json({ success: true, data: user });
  }),

  updateMe: catchAsync(async (req: AuthRequest, res: Response) => {
    const forbidden = ['passwordHash', 'role', 'trustScore', 'skillDna', 'league', 'isSuspended', 'isVerified', 'email'];
    forbidden.forEach((f) => delete req.body[f]);

    const user = await UserModel.findByIdAndUpdate(req.user!.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: user });
  }),

  deleteMe: catchAsync(async (req: AuthRequest, res: Response) => {
    await UserModel.findByIdAndUpdate(req.user!.id, { isSuspended: true, suspensionReason: 'User requested deletion' });
    res.json({ success: true, message: 'Account deactivated' });
  }),

  uploadAvatar: catchAsync(async (req: AuthRequest, res: Response) => {
    if (!req.file) throw new AppError('No file uploaded', 400);
    const { url } = await uploadToCloudinary(req.file.buffer, 'avatars', { transformation: [{ width: 400, height: 400, crop: 'fill' }] });
    await UserModel.findByIdAndUpdate(req.user!.id, { avatar: url });
    res.json({ success: true, data: { avatar: url } });
  }),

  followUser: catchAsync(async (req: AuthRequest, res: Response) => {
    const targetId = req.params.id;
    if (targetId === req.user!.id) throw new AppError('Cannot follow yourself', 400);
    await Promise.all([
      UserModel.findByIdAndUpdate(req.user!.id, { $addToSet: { following: targetId } }),
      UserModel.findByIdAndUpdate(targetId, { $addToSet: { followedBy: req.user!.id } }),
    ]);
    res.json({ success: true });
  }),

  unfollowUser: catchAsync(async (req: AuthRequest, res: Response) => {
    const targetId = req.params.id;
    await Promise.all([
      UserModel.findByIdAndUpdate(req.user!.id, { $pull: { following: targetId } }),
      UserModel.findByIdAndUpdate(targetId, { $pull: { followedBy: req.user!.id } }),
    ]);
    res.json({ success: true });
  }),

  getFollowers: catchAsync(async (req: AuthRequest, res: Response) => {
    const user = await UserModel.findById(req.user!.id).populate('followedBy', 'username displayName avatar trustScore availability.isAvailableNow');
    res.json({ success: true, data: user?.followedBy || [] });
  }),

  getFollowing: catchAsync(async (req: AuthRequest, res: Response) => {
    const user = await UserModel.findById(req.user!.id).populate('following', 'username displayName avatar trustScore availability.isAvailableNow');
    res.json({ success: true, data: user?.following || [] });
  }),

  getStats: catchAsync(async (req: AuthRequest, res: Response) => {
    const user = await UserModel.findById(req.user!.id).select('stats trustScore league leaguePoints skillDna skillCoins timeCoins');
    res.json({ success: true, data: user });
  }),

  getSkillDna: catchAsync(async (req: AuthRequest, res: Response) => {
    const user = await UserModel.findById(req.user!.id).select('skillDna');
    res.json({ success: true, data: user?.skillDna });
  }),

  regenerateSkillDna: catchAsync(async (req: AuthRequest, res: Response) => {
    const dna = await skillDnaService.regenerate(req.user!.id);
    res.json({ success: true, data: dna });
  }),
};

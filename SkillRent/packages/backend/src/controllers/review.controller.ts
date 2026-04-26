import { Response } from 'express';
import { ReviewModel } from '../models/Review.model';
import { MissionModel } from '../models/Mission.model';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';
import { AuthRequest } from '../middleware/auth.middleware';
import { aiService } from '../services/ai.service';
import { missionQueueService } from '../services/queue.service';
import { notificationService } from '../services/notification.service';
import { uploadToCloudinary } from '../config/cloudinary';

export const reviewController = {
  createReview: catchAsync(async (req: AuthRequest, res: Response) => {
    const { missionId, revieweeId, dimensions, text, reviewerRole } = req.body;

    const mission = await MissionModel.findById(missionId);
    if (!mission) throw new AppError('Mission not found', 404);
    if (mission.status !== 'completed') throw new AppError('Mission not completed', 400);

    const existingReview = await ReviewModel.findOne({ missionId, reviewerId: req.user!.id });
    if (existingReview) throw new AppError('Already reviewed this mission', 409);

    // Photos
    const photos: string[] = [];
    if (req.files && Array.isArray(req.files)) {
      for (const file of req.files) {
        const { url } = await uploadToCloudinary(file.buffer, 'reviews');
        photos.push(url);
      }
    }

    const { score, isSuspect } = await aiService.analyzeReviewSentiment(text).catch(() => ({ score: 0, isSuspect: false }));

    const review = await ReviewModel.create({
      missionId,
      reviewerId: req.user!.id,
      revieweeId,
      reviewerRole,
      dimensions,
      text,
      photos,
      sentimentScore: score,
      isSuspect,
      isVerified: true,
    });

    // Queue trust score update
    await missionQueueService.scheduleTrustScore(revieweeId);

    const reviewer = await import('../models/User.model').then((m) => m.UserModel.findById(req.user!.id).select('displayName'));
    await notificationService.notifyReviewReceived(revieweeId, reviewer?.displayName || 'Someone');

    res.status(201).json({ success: true, data: review });
  }),

  getReviewsForUser: catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = req.query;
    const reviews = await ReviewModel.find({ revieweeId: req.params.userId, isFlagged: false, isSuspect: false })
      .populate('reviewerId', 'username displayName avatar')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1 || 0) * (Number(limit) || 20))
      .limit(Number(limit) || 20)
      .lean();
    res.json({ success: true, data: reviews });
  }),

  replyToReview: catchAsync(async (req: AuthRequest, res: Response) => {
    const review = await ReviewModel.findById(req.params.id);
    if (!review) throw new AppError('Review not found', 404);
    if (review.revieweeId.toString() !== req.user!.id) throw new AppError('Not authorized', 403);
    if (review.reply) throw new AppError('Already replied', 409);

    review.reply = req.body.reply;
    review.repliedAt = new Date();
    await review.save();
    res.json({ success: true, data: review });
  }),

  flagReview: catchAsync(async (req: AuthRequest, res: Response) => {
    await ReviewModel.findByIdAndUpdate(req.params.id, { isFlagged: true, flagReason: req.body.reason });
    res.json({ success: true });
  }),
};

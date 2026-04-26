import { UserModel } from '../models/User.model';
import { ReviewModel } from '../models/Review.model';
import { MissionModel } from '../models/Mission.model';
import { ConversationModel } from '../models/Conversation.model';
import { TRUST_BADGE_THRESHOLDS } from '@skill-rent/shared';
import { notificationService } from './notification.service';

const WEIGHTS = { reliability: 0.25, reactivity: 0.20, quality: 0.25, punctuality: 0.15, loyalty: 0.10, verification: 0.05 };

export const trustScoreService = {
  async recalculate(userId: string): Promise<void> {
    const user = await UserModel.findById(userId).select('trustScore isEmailVerified isVerified skills stats');
    if (!user) return;

    const [reviews, missions] = await Promise.all([
      ReviewModel.find({ revieweeId: userId, reviewerRole: 'seeker' }).lean(),
      MissionModel.find({ acceptedBy: userId, status: { $in: ['completed', 'cancelled'] } }).lean(),
    ]);

    const totalMissions = missions.length;
    const completedMissions = missions.filter((m) => m.status === 'completed').length;
    const reliability = totalMissions > 0 ? Math.min((completedMissions / totalMissions) * 100, 100) : 50;

    const avgReviewRatings = reviews.length > 0
      ? reviews.reduce((acc, r) => {
          const dims = r.dimensions as Record<string, number>;
          return acc + (dims.overall || Object.values(dims).reduce((a, v) => a + v, 0) / Object.values(dims).length);
        }, 0) / reviews.length
      : 3;
    const quality = ((avgReviewRatings - 1) / 4) * 100;

    const uniqueSeekers = new Set(missions.filter((m) => m.status === 'completed').map((m) => m.seekerId.toString()));
    const repeatSeekers = totalMissions > 0
      ? [...uniqueSeekers].filter((sId) => missions.filter((m) => m.seekerId.toString() === sId).length > 1).length
      : 0;
    const loyalty = uniqueSeekers.size > 0 ? Math.min((repeatSeekers / uniqueSeekers.size) * 100, 100) : 10;

    const verification = (user.isEmailVerified ? 50 : 0) + (user.isVerified ? 50 : 0);

    const dimensions = {
      reliability: Math.round(reliability),
      reactivity: user.trustScore.reactivity,
      quality: Math.round(quality),
      punctuality: user.trustScore.punctuality,
      loyalty: Math.round(loyalty),
      verification: Math.round(verification),
    };

    const total = Math.round(
      dimensions.reliability * WEIGHTS.reliability +
      dimensions.reactivity * WEIGHTS.reactivity +
      dimensions.quality * WEIGHTS.quality +
      dimensions.punctuality * WEIGHTS.punctuality +
      dimensions.loyalty * WEIGHTS.loyalty +
      dimensions.verification * WEIGHTS.verification
    );

    let badge = 'none';
    if (total >= TRUST_BADGE_THRESHOLDS.elite) badge = 'elite';
    else if (total >= TRUST_BADGE_THRESHOLDS.top_skillee) badge = 'top_skillee';
    else if (total >= TRUST_BADGE_THRESHOLDS.trusted) badge = 'trusted';

    const prevTotal = user.trustScore.total;
    await UserModel.findByIdAndUpdate(userId, {
      trustScore: { ...dimensions, total, badge, lastUpdated: new Date() },
      'stats.averageRating': parseFloat(avgReviewRatings.toFixed(2)),
      'stats.repeatClientRate': parseFloat(loyalty.toFixed(2)),
    });

    if (Math.abs(total - prevTotal) > 5) {
      await notificationService.notifyTrustScoreUpdated(userId, total);
    }
  },

  async updateReactivity(userId: string, responseTimeMinutes: number): Promise<void> {
    const score = responseTimeMinutes <= 5 ? 100 : responseTimeMinutes <= 30 ? 80 : responseTimeMinutes <= 120 ? 60 : 30;
    await UserModel.findByIdAndUpdate(userId, {
      'trustScore.reactivity': score,
      'stats.avgResponseTimeMinutes': responseTimeMinutes,
    });
  },
};

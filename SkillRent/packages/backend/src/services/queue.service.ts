import Bull from 'bull';
import { getRedisClient } from '../config/redis';
import { logger } from '../config/logger';

const redisOptions = { redis: process.env.REDIS_URL || 'redis://localhost:6379' };

export const missionExpiryQueue = new Bull('mission-expiry', redisOptions);
export const evaluationQueue = new Bull('evaluation', redisOptions);
export const trustScoreQueue = new Bull('trust-score', redisOptions);
export const dnaQueue = new Bull('skill-dna', redisOptions);
export const notificationDigestQueue = new Bull('notification-digest', redisOptions);
export const prophecyQueue = new Bull('skill-prophecy', redisOptions);
export const passportQueue = new Bull('skill-passport', redisOptions);

// Processors
missionExpiryQueue.process(async (job) => {
  const { missionId } = job.data;
  const { MissionModel } = await import('../models/Mission.model');
  const mission = await MissionModel.findById(missionId);
  if (mission?.status === 'open') {
    mission.status = 'expired';
    await mission.save();
    logger.debug('Mission expired', { missionId });
  }
});

evaluationQueue.process(async (job) => {
  const { missionId, seekerId, skilleeId } = job.data;
  const { notificationService } = await import('./notification.service');
  await notificationService.createAndSend(seekerId, 'review_requested', 'Rate your mission', 'How did it go?', { missionId, role: 'seeker' });
  await notificationService.createAndSend(skilleeId, 'review_requested', 'Rate your Seeker', 'Share your experience.', { missionId, role: 'skillee' });
});

trustScoreQueue.process(async (job) => {
  const { userId } = job.data;
  const { trustScoreService } = await import('./trustScore.service');
  await trustScoreService.recalculate(userId);
});

dnaQueue.process(async (job) => {
  const { userId } = job.data;
  const { skillDnaService } = await import('./skillDna.service');
  await skillDnaService.regenerate(userId);
});

notificationDigestQueue.process(async (job) => {
  const { UserModel } = await import('../models/User.model');
  const { MissionModel } = await import('../models/Mission.model');
  const users = await UserModel.find({
    'notificationPreferences.morningDigest': true,
    isGhost: false,
    isSuspended: false,
    role: { $in: ['skillee', 'both'] },
  }).select('_id location skills');

  for (const user of users) {
    const nearbyCount = await MissionModel.countDocuments({
      status: 'open',
      'location.coordinates': {
        $near: { $geometry: { type: 'Point', coordinates: user.location.coordinates.coordinates }, $maxDistance: user.location.radius * 1000 },
      },
    });
    if (nearbyCount > 0) {
      const { notificationService } = await import('./notification.service');
      await notificationService.createAndSend(
        user.id,
        'morning_digest',
        'Skills needed near you',
        `${nearbyCount} people near you need your skills today`,
        { count: String(nearbyCount) }
      );
    }
  }
});

prophecyQueue.process(async (job) => {
  const { lat, lng, categories } = job.data;
  const { prophecyService } = await import('./prophecy.service');
  await prophecyService.generateForZone(lat, lng, categories);
});

export const missionQueueService = {
  async scheduleExpiry(missionId: string, expiresAt: Date): Promise<void> {
    const delay = expiresAt.getTime() - Date.now();
    if (delay > 0) {
      await missionExpiryQueue.add({ missionId }, { delay, jobId: `expire:${missionId}`, removeOnComplete: true });
    }
  },

  async scheduleEvaluation(missionId: string, seekerId: string, skilleeId: string): Promise<void> {
    await evaluationQueue.add({ missionId, seekerId, skilleeId }, { delay: 30 * 60 * 1000, removeOnComplete: true });
  },

  async scheduleTrustScore(userId: string): Promise<void> {
    await trustScoreQueue.add({ userId }, { jobId: `trust:${userId}`, removeOnComplete: true });
  },

  async scheduleDnaUpdate(userId: string): Promise<void> {
    await dnaQueue.add({ userId }, { jobId: `dna:${userId}`, removeOnComplete: true });
  },

  async scheduleProphecy(lat: number, lng: number, categories: string[]): Promise<void> {
    await prophecyQueue.add({ lat, lng, categories }, { removeOnComplete: true });
  },
};

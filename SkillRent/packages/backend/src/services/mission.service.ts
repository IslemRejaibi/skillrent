import mongoose from 'mongoose';
import { MissionModel } from '../models/Mission.model';
import { UserModel } from '../models/User.model';
import { AppError } from '../utils/AppError';
import { aiService } from './ai.service';
import { surgeService } from './surge.service';
import { notificationService } from './notification.service';
import { missionQueueService } from './queue.service';
import { MissionFilters } from '@skill-rent/shared';

export const missionService = {
  async createMission(seekerId: string, data: Record<string, unknown>): Promise<typeof MissionModel.prototype> {
    const seeker = await UserModel.findById(seekerId).select('location role trustScore stats');
    if (!seeker) throw new AppError('User not found', 404);
    if (!['seeker', 'both', 'admin'].includes(seeker.role)) throw new AppError('Must be a Seeker to post missions', 403);

    // AI analysis
    const aiAnalysis = await aiService.analyzeMission(
      data.title as string,
      data.description as string,
      seeker.location.coordinates.coordinates as [number, number]
    ).catch(() => null);

    // Surge check — fall back to seeker's stored location if mission location omitted
    const missionCoords = (data.location as any)?.coordinates?.coordinates as [number, number] | undefined;
    const [lng, lat] = missionCoords ?? (seeker.location.coordinates.coordinates as [number, number]);
    const surgeMultiplier = await surgeService.getMultiplierForZone(
      lat, lng,
      aiAnalysis?.suggestedCategory || (data.category as string)
    ).catch(() => 1.0);

    const budget = data.budget as { amount: number; currency?: string; type?: string };
    const effectiveAmount = budget.amount * surgeMultiplier;

    const expiresMap: Record<string, number> = { urgent: 1, today: 12, week: 168, planned: 720 };
    const expiresAt = new Date(Date.now() + (expiresMap[data.urgency as string] || 12) * 60 * 60 * 1000);

    const mission = await MissionModel.create({
      seekerId,
      ...data,
      budget: { ...budget, surgeMultiplier, effectiveAmount },
      expiresAt,
      isSurge: surgeMultiplier > 1.0,
      surgeMultiplier,
      aiAnalysis: aiAnalysis ? { ...aiAnalysis, isSquadRecommended: aiAnalysis.isSquadRecommended } : undefined,
    });

    // Queue expiry job
    await missionQueueService.scheduleExpiry(mission.id, expiresAt);

    // Notify matched skillees
    if (aiAnalysis?.matchedSkilleeIds?.length) {
      await notificationService.notifyMissionNearby(
        mission,
        aiAnalysis.matchedSkilleeIds.map(String)
      );
    }

    return mission;
  },

  async getFeed(filters: MissionFilters, userId?: string): Promise<{
    missions: (typeof MissionModel.prototype)[];
    total: number;
    hasMore: boolean;
  }> {
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, 50);
    const skip = (page - 1) * limit;

    const query: Record<string, unknown> = { status: 'open' };

    if (filters.category) query.category = filters.category;
    if (filters.urgency) query.urgency = filters.urgency;
    if (filters.isSwap) query.isSwap = true;
    if (filters.isSquad) query.missionType = 'squad';
    if (filters.isSurge) query.isSurge = true;
    if (filters.minBudget || filters.maxBudget) {
      query['budget.effectiveAmount'] = {};
      if (filters.minBudget) (query['budget.effectiveAmount'] as Record<string, unknown>).$gte = filters.minBudget;
      if (filters.maxBudget) (query['budget.effectiveAmount'] as Record<string, unknown>).$lte = filters.maxBudget;
    }

    // Geospatial filter
    if (filters.lat && filters.lng && filters.maxDistance) {
      query['location.coordinates'] = {
        $near: {
          $geometry: { type: 'Point', coordinates: [filters.lng, filters.lat] },
          $maxDistance: filters.maxDistance * 1000,
        },
      };
    }

    const [rawMissions, total] = await Promise.all([
      MissionModel.find(query)
        .populate('seekerId', 'username displayName avatar trustScore')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      MissionModel.countDocuments(query),
    ]);

    // Rename populated seekerId → seeker to match the MissionCard frontend type
    const missions = rawMissions.map((m: any) => {
      const { seekerId, ...rest } = m;
      return { ...rest, seeker: seekerId };
    });

    return { missions, total, hasMore: skip + missions.length < total };
  },

  async getMissionById(id: string, viewerId?: string): Promise<typeof MissionModel.prototype> {
    const mission = await MissionModel.findById(id)
      .populate('seekerId', 'username displayName avatar trustScore stats')
      .populate('acceptedBy', 'username displayName avatar trustScore');
    if (!mission) throw new AppError('Mission not found', 404);

    if (viewerId) {
      await MissionModel.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });
    }
    return mission;
  },

  async acceptMission(missionId: string, skilleeId: string): Promise<typeof MissionModel.prototype> {
    const mission = await MissionModel.findById(missionId);
    if (!mission) throw new AppError('Mission not found', 404);
    if (mission.status !== 'open') throw new AppError('Mission is no longer available', 409);
    if (mission.seekerId.toString() === skilleeId) throw new AppError('Cannot accept your own mission', 400);

    const skillee = await UserModel.findById(skilleeId).select('trustScore role');
    if (!skillee) throw new AppError('User not found', 404);
    if (!['skillee', 'both'].includes(skillee.role)) throw new AppError('Must be a Skillee to accept missions', 403);
    if (mission.budget.effectiveAmount > 500 && skillee.trustScore.total < 40) {
      throw new AppError('Trust Score too low for high-value missions', 403);
    }

    mission.status = 'matched';
    mission.acceptedBy = new mongoose.Types.ObjectId(skilleeId);
    await mission.save();

    await notificationService.notifyMissionMatched(mission.seekerId.toString(), mission.id);

    return mission;
  },

  async completeMission(missionId: string, userId: string): Promise<typeof MissionModel.prototype> {
    const mission = await MissionModel.findById(missionId);
    if (!mission) throw new AppError('Mission not found', 404);
    if (!['matched', 'inProgress'].includes(mission.status)) throw new AppError('Mission cannot be completed in current state', 400);

    const isSeeker = mission.seekerId.toString() === userId;
    const isSkillee = mission.acceptedBy?.toString() === userId;
    if (!isSeeker && !isSkillee) throw new AppError('Not authorized to complete this mission', 403);

    mission.status = 'completed';
    await mission.save();

    // Trigger evaluation queue
    await missionQueueService.scheduleEvaluation(mission.id, mission.seekerId.toString(), mission.acceptedBy?.toString() || '');

    // Update stats
    await Promise.all([
      UserModel.findByIdAndUpdate(mission.seekerId, { $inc: { 'stats.missionsAsSeeker': 1 } }),
      mission.acceptedBy && UserModel.findByIdAndUpdate(mission.acceptedBy, { $inc: { 'stats.missionsCompleted': 1 } }),
    ]);

    return mission;
  },

  async cancelMission(missionId: string, userId: string): Promise<typeof MissionModel.prototype> {
    const mission = await MissionModel.findById(missionId);
    if (!mission) throw new AppError('Mission not found', 404);
    if (!['open', 'matched'].includes(mission.status)) throw new AppError('Cannot cancel mission in current state', 400);
    if (mission.seekerId.toString() !== userId && !['admin'].includes('')) throw new AppError('Not authorized', 403);

    mission.status = 'cancelled';
    await mission.save();

    if (mission.acceptedBy) {
      await notificationService.notifyMissionCancelled(mission.acceptedBy.toString(), mission.id);
    }

    return mission;
  },

  async postFlash(seekerId: string, data: Record<string, unknown>): Promise<typeof MissionModel.prototype> {
    const mission = await MissionModel.create({
      seekerId,
      ...data,
      missionType: 'flash',
      isFlash: true,
      urgency: 'urgent',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    const nearbySkillees = await UserModel.find({
      'location.coordinates': {
        $near: {
          $geometry: { type: 'Point', coordinates: (data.location as { coordinates: { coordinates: [number, number] } }).coordinates.coordinates },
          $maxDistance: 5000,
        },
      },
      'availability.isAvailableNow': true,
      isGhost: false,
      isSuspended: false,
    }).select('_id').lean();

    await notificationService.notifyFlashAlert(mission, nearbySkillees.map((s) => s._id.toString()));

    return mission;
  },

  async getNearbyMissions(lat: number, lng: number, radiusKm = 5, limit = 20): Promise<(typeof MissionModel.prototype)[]> {
    return MissionModel.find({
      status: 'open',
      'location.coordinates': {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: radiusKm * 1000,
        },
      },
    })
      .populate('seekerId', 'username displayName avatar trustScore')
      .limit(limit)
      .lean();
  },
};

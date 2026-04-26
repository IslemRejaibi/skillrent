import { MissionModel } from '../models/Mission.model';
import { aiService } from './ai.service';
import { cache } from '../config/redis';
import { SKILL_CATEGORIES } from '@skill-rent/shared';

export const prophecyService = {
  async generateForZone(lat: number, lng: number, categories = [...SKILL_CATEGORIES]): Promise<Record<string, unknown>> {
    const cacheKey = `prophecy:${lat.toFixed(1)}:${lng.toFixed(1)}`;
    const cached = await cache.get<Record<string, unknown>>(cacheKey);
    if (cached) return cached;

    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const historicalMissions = await MissionModel.aggregate([
      {
        $match: {
          'location.coordinates': {
            $near: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: 5000 },
          },
          createdAt: { $gte: ninetyDaysAgo },
        },
      },
      {
        $group: {
          _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, category: '$category' },
          count: { $sum: 1 },
          avgBudget: { $avg: '$budget.amount' },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);

    const prophecy = await aiService.generateProphecy(historicalMissions, `${lat},${lng}`, categories as unknown as string[]);

    const result = {
      zone: { lat, lng, radiusKm: 5 },
      generatedAt: new Date().toISOString(),
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      ...prophecy,
    };

    await cache.set(cacheKey, result, 6 * 60 * 60); // 6h cache
    return result;
  },

  async getForUser(lat: number, lng: number): Promise<Record<string, unknown>> {
    return this.generateForZone(lat, lng);
  },
};

import { MissionModel } from '../models/Mission.model';
import { UserModel } from '../models/User.model';
import { cache } from '../config/redis';
import { SURGE_MULTIPLIERS } from '@skill-rent/shared';

const SURGE_EXEMPT_CATEGORIES = ['health', 'home']; // never surge these in emergency context
const CACHE_TTL = 15 * 60; // 15 min

export const surgeService = {
  async getMultiplierForZone(lat: number, lng: number, category: string): Promise<number> {
    if (SURGE_EXEMPT_CATEGORIES.includes(category)) return 1.0;

    const cacheKey = `surge:${lat.toFixed(2)}:${lng.toFixed(2)}:${category}`;
    const cached = await cache.get<number>(cacheKey);
    if (cached) return cached;

    const [demandCount, supplyCount] = await Promise.all([
      MissionModel.countDocuments({
        status: 'open',
        category,
        'location.coordinates': {
          $near: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: 2000 },
        },
        createdAt: { $gte: new Date(Date.now() - 30 * 60 * 1000) },
      }),
      UserModel.countDocuments({
        'availability.isAvailableNow': true,
        isGhost: false,
        isSuspended: false,
        'skills.category': category,
        'location.coordinates': {
          $near: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: 2000 },
        },
      }),
    ]);

    const ratio = supplyCount === 0 ? 10 : demandCount / supplyCount;
    let multiplier: number;

    if (ratio <= 1) multiplier = SURGE_MULTIPLIERS.normal;
    else if (ratio <= 2) multiplier = SURGE_MULTIPLIERS.moderate;
    else if (ratio <= 4) multiplier = SURGE_MULTIPLIERS.high;
    else if (ratio <= 8) multiplier = SURGE_MULTIPLIERS.critical;
    else multiplier = SURGE_MULTIPLIERS.max;

    await cache.set(cacheKey, multiplier, CACHE_TTL);
    return multiplier;
  },

  getSurgeLevel(multiplier: number): string {
    if (multiplier <= 1.0) return 'normal';
    if (multiplier <= 1.2) return 'moderate';
    if (multiplier <= 1.5) return 'high';
    return 'critical';
  },
};

/**
 * Neighbourhood Pulse Service
 * Aggregates hyper-local economy metrics for a given zone.
 */
import { MissionModel as Mission } from '../models/Mission.model';
import { UserModel as User } from '../models/User.model';
import { logger } from '../config/logger';

export interface PulseData {
  zone: { lat: number; lng: number; radiusKm: number };
  period: { from: string; to: string };
  missionsThisWeek: number;
  missionsPrevWeek: number;
  missionsTrend: number;
  avgRevenueDistributed: number;
  topCategories: Array<{ category: string; count: number }>;
  completionRate: number;
  activeSkillees: number;
  ecoCo2Saved: number;
  marketTension: Record<string, { demand: number; supply: number }>;
}

export async function getZonePulse(lat: number, lng: number, radiusKm: number = 2): Promise<PulseData> {
  try {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const geo = { $nearSphere: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: radiusKm * 1000 } };

    const [thisWeek, prevWeek] = await Promise.all([
      Mission.countDocuments({ 'location.coordinates': geo, createdAt: { $gte: weekAgo } }),
      Mission.countDocuments({ 'location.coordinates': geo, createdAt: { $gte: twoWeeksAgo, $lt: weekAgo } }),
    ]);

    const topCats = await Mission.aggregate([
      { $match: { 'location.coordinates': geo, createdAt: { $gte: weekAgo } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 3 },
    ]).catch(() => []);

    const completed = await Mission.countDocuments({ 'location.coordinates': geo, createdAt: { $gte: weekAgo }, status: 'completed' });
    const total = Math.max(thisWeek, 1);

    const activeSkillees = await User.countDocuments({
      'location.coordinates': geo,
      role: { $in: ['skillee', 'both'] },
      isGhost: { $ne: true },
    });

    const trend = prevWeek > 0 ? Math.round(((thisWeek - prevWeek) / prevWeek) * 100) : 0;

    return {
      zone: { lat, lng, radiusKm },
      period: { from: weekAgo.toISOString(), to: now.toISOString() },
      missionsThisWeek: thisWeek,
      missionsPrevWeek: prevWeek,
      missionsTrend: trend,
      avgRevenueDistributed: 0,
      topCategories: topCats.map((c: any) => ({ category: c._id, count: c.count })),
      completionRate: Math.round((completed / total) * 100),
      activeSkillees,
      ecoCo2Saved: 0,
      marketTension: {},
    };
  } catch (err) {
    logger.error('Pulse query failed', { err });
    return { zone: { lat, lng, radiusKm }, period: { from: '', to: '' }, missionsThisWeek: 0, missionsPrevWeek: 0, missionsTrend: 0, avgRevenueDistributed: 0, topCategories: [], completionRate: 0, activeSkillees: 0, ecoCo2Saved: 0, marketTension: {} };
  }
}

/**
 * Eco Score Service
 * Manages CO2 impact tracking per mission and per user.
 */
import { UserModel as User } from '../models/User.model';
import { MissionModel as Mission } from '../models/Mission.model';
import { calculateMissionEcoScore, estimateAlternativeDistance, type TransportMode } from '@skill-rent/shared';
import { logger } from '../config/logger';

export async function recordMissionEcoImpact(
  missionId: string,
  missionDistanceKm: number,
  transportMode: TransportMode,
  category: string,
  isDigital: boolean,
): Promise<number> {
  try {
    const alternativeDistanceKm = estimateAlternativeDistance(missionDistanceKm, category);
    const isEcoPlus = ['home', 'education'].includes(category);

    const result = calculateMissionEcoScore({
      missionDistanceKm, alternativeDistanceKm, transportMode, isEcoPlus, isDigital,
    });

    await Mission.findByIdAndUpdate(missionId, {
      'ecoImpact.co2SavedKg': result.co2SavedKg,
      isEcoPlus,
    });

    return result.co2SavedKg;
  } catch (err) {
    logger.error('Failed to record eco impact', { err, missionId });
    return 0;
  }
}

export async function updateUserEcoScore(userId: string, co2SavedKg: number, transportMode: TransportMode): Promise<void> {
  const inc: Record<string, number> = { 'ecoScore.totalCo2Saved': co2SavedKg };
  if (transportMode === 'bike' || transportMode === 'walk') inc['ecoScore.bikeMissions'] = 1;
  await User.findByIdAndUpdate(userId, { $inc: inc });
}

export async function getZoneEcoScore(lat: number, lng: number, radiusKm: number = 2): Promise<{ totalCo2: number; missionCount: number }> {
  const missions = await Mission.find({
    'location.coordinates': { $nearSphere: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: radiusKm * 1000 } },
    status: 'completed',
    'ecoImpact.co2SavedKg': { $gt: 0 },
  }).select('ecoImpact.co2SavedKg');

  const totalCo2 = missions.reduce((sum: number, m: any) => sum + ((m as any).ecoImpact?.co2SavedKg || 0), 0);
  return { totalCo2: parseFloat(totalCo2.toFixed(2)), missionCount: missions.length };
}

export async function getPlatformEcoScore(): Promise<{ totalCo2: number; totalMissions: number; totalUsers: number }> {
  const [result] = await Mission.aggregate([
    { $match: { status: 'completed', 'ecoImpact.co2SavedKg': { $gt: 0 } } },
    { $group: { _id: null, totalCo2: { $sum: '$ecoImpact.co2SavedKg' }, count: { $sum: 1 } } },
  ]);
  const totalUsers = await User.countDocuments({ 'ecoScore.totalCo2Saved': { $gt: 0 } });
  return { totalCo2: result?.totalCo2 || 0, totalMissions: result?.count || 0, totalUsers };
}

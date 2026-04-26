/**
 * Geospatial Service
 * MongoDB 2dsphere queries for proximity matching.
 */
import { UserModel as User } from '../models/User.model';
import { MissionModel as Mission } from '../models/Mission.model';
import { logger } from '../config/logger';

export interface NearbyUser {
  _id: string;
  username: string;
  displayName: string;
  avatar: string;
  skills: any[];
  trustScore: { total: number };
  distanceMeters: number;
}

export async function findNearbySkillees(
  lat: number, lng: number, radiusKm: number, category?: string, limit: number = 20,
): Promise<NearbyUser[]> {
  try {
    const matchStage: any = {
      role: { $in: ['skillee', 'both'] },
      isGhost: { $ne: true },
    };
    if (category) matchStage['skills.category'] = category;

    const results = await User.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distanceMeters',
          maxDistance: radiusKm * 1000,
          query: matchStage,
          spherical: true,
        },
      },
      { $sort: { 'trustScore.total': -1, distanceMeters: 1 } },
      { $limit: limit },
      { $project: { username: 1, displayName: 1, avatar: 1, skills: 1, trustScore: 1, distanceMeters: 1 } },
    ]);
    return results;
  } catch (err) {
    logger.error('Nearby skillees query failed', { err });
    return [];
  }
}

export async function findNearbyMissions(
  lat: number, lng: number, radiusKm: number, filters: { category?: string; urgency?: string; isSquad?: boolean } = {}, limit: number = 50,
): Promise<any[]> {
  const query: any = {
    status: 'open',
    'location.coordinates': { $nearSphere: { $geometry: { type: 'Point', coordinates: [lng, lat] }, $maxDistance: radiusKm * 1000 } },
  };
  if (filters.category) query.category = filters.category;
  if (filters.urgency) query.urgency = filters.urgency;
  if (filters.isSquad !== undefined) query.isSquad = filters.isSquad;

  return Mission.find(query).limit(limit).populate('seekerId', 'username displayName avatar').lean();
}

export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

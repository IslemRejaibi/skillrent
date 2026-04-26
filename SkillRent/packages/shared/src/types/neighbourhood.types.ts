import { SkillCategory } from './user.types';

export interface ZoneMetrics {
  weeklyMissions: number;
  weeklyMissionsDelta: number;
  avgLocalRevenue: number;
  topCategories: { category: SkillCategory; count: number }[];
  completionRate: number;
  activeSkillees: number;
  ecoScoreKg: number;
  marketTension: { category: SkillCategory; ratio: number; status: 'tight' | 'balanced' | 'loose' }[];
  generatedAt: string;
}

export interface NeighbourhoodPulse {
  zone: {
    lat: number;
    lng: number;
    radiusKm: number;
    city?: string;
    district?: string;
  };
  current: ZoneMetrics;
  previous: ZoneMetrics;
  trends: {
    missionsTrend: 'up' | 'stable' | 'down';
    revenueTrend: 'up' | 'stable' | 'down';
    ecoTrend: 'up' | 'stable' | 'down';
  };
}

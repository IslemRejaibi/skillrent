import { SkillCategory } from './user.types';

export type ProphecyConfidence = 'low' | 'medium' | 'high';

export interface ProphecyDataPoint {
  date: string;
  expectedDemand: number;
  confidence: ProphecyConfidence;
  surgeExpected: boolean;
  factors: string[];
}

export interface CategoryProphecy {
  category: SkillCategory;
  forecast: ProphecyDataPoint[];
  trend: 'up' | 'stable' | 'down';
  insightText: string;
  bestDayToWork?: string;
  estimatedEarnings?: number;
}

export interface SkillProphecy {
  zone: {
    lat: number;
    lng: number;
    radiusKm: number;
  };
  generatedAt: string;
  validUntil: string;
  categories: CategoryProphecy[];
  overallInsight: string;
  weatherFactor?: string;
  eventFactor?: string;
}

import { SkillCategory } from './user.types';

export type SurgeLevel = 'normal' | 'moderate' | 'high' | 'critical' | 'maximum';

export interface SurgeZone {
  _id: string;
  center: { lat: number; lng: number };
  radiusKm: number;
  category: SkillCategory;
  multiplier: number;
  level: SurgeLevel;
  demandCount: number;
  supplyCount: number;
  ratio: number;
  activeSince: string;
  expiresAt: string;
}

export interface SurgeHistory {
  timestamp: string;
  multiplier: number;
  level: SurgeLevel;
}

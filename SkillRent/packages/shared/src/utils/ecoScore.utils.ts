/**
 * Eco Score Utilities
 * Quantifies environmental impact of local skill economy.
 * CO2 saved per mission using ADEME emission factors.
 */

export type TransportMode = 'car' | 'bike' | 'walk' | 'transit' | 'unknown';
export type EcoBadgeLevel = 'none' | 'seed' | 'sprout' | 'tree' | 'forest' | 'champion';

export interface EcoMissionInput {
  missionDistanceKm: number;
  alternativeDistanceKm: number;
  transportMode: TransportMode;
  isEcoPlus: boolean;
  isDigital: boolean;
}

export interface EcoScoreResult {
  co2SavedKg: number;
  treeFraction: number;
  bonusMultiplier: number;
  breakdown: string;
}

export interface UserEcoSummary {
  totalCo2SavedKg: number;
  treesPlanted: number;
  nextTreeProgress: number;
  badgeLevel: EcoBadgeLevel;
  ecoMissionsCount: number;
  greenTransportCount: number;
}

const EMISSION_FACTORS: Record<TransportMode, number> = {
  car: 0.193, transit: 0.068, bike: 0.0, walk: 0.0, unknown: 0.193,
};
const ALT_FACTOR = 0.193;
const KG_PER_TREE = 100;
const MIN_CO2 = 0.05;
const DIGITAL_DEFAULT = 0.5;

const BADGE_THRESHOLDS: Array<{ level: EcoBadgeLevel; minKg: number }> = [
  { level: 'champion', minKg: 500 }, { level: 'forest', minKg: 200 },
  { level: 'tree', minKg: 100 }, { level: 'sprout', minKg: 25 },
  { level: 'seed', minKg: 5 }, { level: 'none', minKg: 0 },
];

export function calculateMissionEcoScore(input: EcoMissionInput): EcoScoreResult {
  if (input.isDigital) {
    const co2 = DIGITAL_DEFAULT * (input.isEcoPlus ? 1.5 : 1.0);
    return {
      co2SavedKg: parseFloat(co2.toFixed(3)),
      treeFraction: co2 / KG_PER_TREE,
      bonusMultiplier: input.isEcoPlus ? 1.5 : 1.0,
      breakdown: `Digital mission: ${co2.toFixed(2)} kg CO2 saved`,
    };
  }

  const missionEmission = input.missionDistanceKm * EMISSION_FACTORS[input.transportMode];
  const altEmission = input.alternativeDistanceKm * ALT_FACTOR;
  let baseSaving = Math.max(MIN_CO2, altEmission - missionEmission);

  let bonus = 1.0;
  if (input.transportMode === 'bike' || input.transportMode === 'walk') bonus *= 1.5;
  if (input.isEcoPlus) bonus *= 1.5;
  if (input.missionDistanceKm <= 1.0) bonus *= 1.2;

  const co2 = parseFloat((baseSaving * bonus).toFixed(3));
  return {
    co2SavedKg: co2,
    treeFraction: co2 / KG_PER_TREE,
    bonusMultiplier: parseFloat(bonus.toFixed(2)),
    breakdown: `Alt: ${altEmission.toFixed(2)}kg - Mission: ${missionEmission.toFixed(2)}kg = ${co2}kg saved`,
  };
}

export function computeUserEcoSummary(
  totalCo2: number, ecoMissions: number, greenTransport: number,
): UserEcoSummary {
  const trees = Math.floor(totalCo2 / KG_PER_TREE);
  const progress = Math.round(((totalCo2 % KG_PER_TREE) / KG_PER_TREE) * 100);
  let badge: EcoBadgeLevel = 'none';
  for (const t of BADGE_THRESHOLDS) { if (totalCo2 >= t.minKg) { badge = t.level; break; } }
  return { totalCo2SavedKg: parseFloat(totalCo2.toFixed(2)), treesPlanted: trees, nextTreeProgress: progress, badgeLevel: badge, ecoMissionsCount: ecoMissions, greenTransportCount: greenTransport };
}

export function estimateAlternativeDistance(missionDist: number, category: string): number {
  const defaults: Record<string, number> = { tech: 8, design: 12, education: 6, home: 10, health: 5, music: 8, culinary: 7, sport: 6, legal: 10, other: 8 };
  return Math.max(defaults[category] || 8, missionDist * 2);
}

export function formatCO2(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)} t`;
  if (kg >= 1) return `${kg.toFixed(1)} kg`;
  return `${(kg * 1000).toFixed(0)} g`;
}

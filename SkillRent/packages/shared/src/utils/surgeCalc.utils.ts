/**
 * Surge Mode Calculation Utilities
 * ---------------------------------
 * Real-time dynamic pricing engine inspired by ride-sharing surge mechanics.
 *
 * Multiplier is determined by the ratio of open missions (demand) to
 * active available Skillees (supply) within a 2 km zone, per category.
 *
 * Multiplier tiers:
 *   1.0x — Normal    (ratio ≤ 1.5)
 *   1.2x — Moderate  (ratio 1.5–2.5)
 *   1.5x — High      (ratio 2.5–4.0)
 *   2.0x — Critical  (ratio 4.0–6.0)
 *   2.5x — Maximum   (ratio > 6.0)  — hard cap to prevent abuse
 */

import type { SurgeLevel } from '../types/surge.types';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface SurgeInput {
  /** Number of open/unmatched missions in the zone+category */
  demandCount: number;
  /** Number of available active Skillees in the zone+category */
  supplyCount: number;
  /** Trust Score of the Skillee (0–100). Elite Skillees get a slight bonus */
  trustScore?: number;
}

export interface SurgeResult {
  /** The computed multiplier (1.0 – 2.5) */
  multiplier: number;
  /** Human-readable surge level */
  level: SurgeLevel;
  /** The raw demand/supply ratio */
  ratio: number;
  /** Explanation string for UI transparency */
  reason: string;
  /** Whether this category is exempt from surge (social categories) */
  isExempt: boolean;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

/** Absolute maximum multiplier — ethical cap */
export const SURGE_MAX_MULTIPLIER = 2.5;

/** Minimum supply to avoid divide-by-zero (assume 1 Skillee exists) */
const MIN_SUPPLY = 1;

/** Categories exempt from surge pricing (social/emergency) */
export const SURGE_EXEMPT_CATEGORIES = new Set([
  'health',  // Assistance médicale
]);

/** Trust Score thresholds for elite bonus */
const ELITE_TRUST_THRESHOLD = 85;
const ELITE_SURGE_BONUS = 0.1; // +0.1x for Elite Skillees

/** Tier boundaries */
const TIER_MODERATE = 1.5;
const TIER_HIGH = 2.5;
const TIER_CRITICAL = 4.0;
const TIER_MAXIMUM = 6.0;

/* ------------------------------------------------------------------ */
/*  Core calculation                                                   */
/* ------------------------------------------------------------------ */

/**
 * Calculate the surge multiplier for a given zone+category snapshot.
 */
export function calculateSurge(input: SurgeInput, category?: string): SurgeResult {
  /* Check exemption first */
  if (category && SURGE_EXEMPT_CATEGORIES.has(category)) {
    return {
      multiplier: 1.0,
      level: 'normal',
      ratio: 0,
      reason: 'Category exempt from surge pricing',
      isExempt: true,
    };
  }

  const supply = Math.max(input.supplyCount, MIN_SUPPLY);
  const ratio = input.demandCount / supply;

  let multiplier: number;
  let level: SurgeLevel;

  if (ratio <= TIER_MODERATE) {
    multiplier = 1.0;
    level = 'normal';
  } else if (ratio <= TIER_HIGH) {
    /* Linear interpolation between 1.0 and 1.2 */
    const t = (ratio - TIER_MODERATE) / (TIER_HIGH - TIER_MODERATE);
    multiplier = 1.0 + t * 0.2;
    level = 'moderate';
  } else if (ratio <= TIER_CRITICAL) {
    /* Linear interpolation between 1.2 and 1.5 */
    const t = (ratio - TIER_HIGH) / (TIER_CRITICAL - TIER_HIGH);
    multiplier = 1.2 + t * 0.3;
    level = 'high';
  } else if (ratio <= TIER_MAXIMUM) {
    /* Linear interpolation between 1.5 and 2.0 */
    const t = (ratio - TIER_CRITICAL) / (TIER_MAXIMUM - TIER_CRITICAL);
    multiplier = 1.5 + t * 0.5;
    level = 'critical';
  } else {
    multiplier = 2.0 + Math.min(0.5, (ratio - TIER_MAXIMUM) * 0.05);
    level = 'maximum';
  }

  /* Elite Trust Score bonus */
  if (input.trustScore && input.trustScore >= ELITE_TRUST_THRESHOLD) {
    multiplier += ELITE_SURGE_BONUS;
  }

  /* Hard cap */
  multiplier = Math.min(SURGE_MAX_MULTIPLIER, parseFloat(multiplier.toFixed(2)));

  const reason = buildSurgeReason(level, input.demandCount, supply, ratio);

  return {
    multiplier,
    level,
    ratio: parseFloat(ratio.toFixed(2)),
    reason,
    isExempt: false,
  };
}

/**
 * Apply surge to a base price.
 */
export function applySurge(basePrice: number, surgeMultiplier: number): number {
  return parseFloat((basePrice * surgeMultiplier).toFixed(2));
}

/**
 * Determine if surge is currently active in a zone.
 */
export function isSurgeActive(multiplier: number): boolean {
  return multiplier > 1.0;
}

/**
 * Get the CSS colour associated with a surge level (for badges).
 */
export function getSurgeColor(level: SurgeLevel): string {
  switch (level) {
    case 'normal':
      return '#00C896'; // success green
    case 'moderate':
      return '#FFD600'; // accent yellow
    case 'high':
      return '#FF8C42'; // warning orange
    case 'critical':
      return '#FF4757'; // danger red
    case 'maximum':
      return '#FF4757'; // danger red (pulsing)
    default:
      return '#6B6890';
  }
}

/**
 * Format a surge multiplier for display (e.g. "×1.5").
 */
export function formatSurgeMultiplier(multiplier: number): string {
  if (multiplier <= 1.0) return '';
  return `×${multiplier.toFixed(1)}`;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function buildSurgeReason(
  level: SurgeLevel,
  demand: number,
  supply: number,
  ratio: number,
): string {
  if (level === 'normal') {
    return 'Balanced demand and supply in your area';
  }
  return `High demand: ${demand} open missions for ${supply} available Skillee${supply > 1 ? 's' : ''} (ratio ${ratio.toFixed(1)})`;
}

/**
 * Estimate when surge might end based on historical patterns.
 * Returns estimated minutes until normal pricing resumes.
 */
export function estimateSurgeDuration(
  currentLevel: SurgeLevel,
  historicalAvgMinutes?: number,
): number {
  const defaults: Record<SurgeLevel, number> = {
    normal: 0,
    moderate: 15,
    high: 30,
    critical: 45,
    maximum: 60,
  };
  return historicalAvgMinutes ?? defaults[currentLevel];
}

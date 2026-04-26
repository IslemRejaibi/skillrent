/**
 * Skill DNA Utilities
 * -------------------
 * Algorithmic computation of the 8-dimension radar chart
 * that forms each user's unique competency fingerprint.
 *
 * Each axis (category) score is 0–100, derived from:
 *   - Missions completed in that category (weight: 40%)
 *   - Average rating received (weight: 30%)
 *   - Certifications earned (weight: 15%)
 *   - Account age in months (weight: 15%, capped)
 */

import type { SkillCategory } from '../types/user.types';
import { SKILL_CATEGORIES } from './constants';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

/** Raw input needed to compute a single axis */
export interface CategoryInput {
  /** Number of missions completed in this category */
  missionsCompleted: number;
  /** Average star rating (0–5) across those missions */
  avgRating: number;
  /** Number of Academy certifications earned in this category */
  certifications: number;
  /** Account age in months (shared across all categories) */
  accountAgeMonths: number;
}

/** The full DNA object stored on the User model */
export interface SkillDnaValues {
  tech: number;
  design: number;
  education: number;
  home: number;
  health: number;
  music: number;
  culinary: number;
  sport: number;
  legal: number;
  other: number;
}

/** Result of a DNA comparison between two users */
export interface DnaComparisonResult {
  /** Euclidean distance (0 = identical, higher = more different) */
  distance: number;
  /** Complementarity score 0–100 (how well they fill each other's gaps) */
  complementarity: number;
  /** Per-axis delta (positive = user A stronger, negative = user B stronger) */
  deltas: Record<SkillCategory, number>;
  /** Categories where user B fills gaps for user A */
  complementaryCategories: SkillCategory[];
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

/** Colours mapped to each category (from design system) */
export const CATEGORY_COLORS: Record<SkillCategory, string> = {
  tech: '#3D8EFF',
  design: '#FF6B9D',
  education: '#00C896',
  home: '#FF8C42',
  health: '#FF4757',
  music: '#9B59B6',
  culinary: '#E67E22',
  sport: '#27AE60',
  legal: '#2C3E50',
  other: '#7F8C8D',
};

/** Weights for the composite score formula */
const WEIGHT_MISSIONS = 0.4;
const WEIGHT_RATING = 0.3;
const WEIGHT_CERTS = 0.15;
const WEIGHT_AGE = 0.15;

/** Thresholds for diminishing-returns normalisation */
const MISSIONS_FULL_SCORE = 50; // 50 missions → 100% on the missions axis
const CERTS_FULL_SCORE = 5;     // 5 certifications → 100%
const AGE_FULL_SCORE_MONTHS = 24; // 2 years → 100%

/* ------------------------------------------------------------------ */
/*  Core calculation                                                   */
/* ------------------------------------------------------------------ */

/**
 * Normalise a raw value to 0–100 with diminishing returns (square root curve).
 * This ensures early progress feels rewarding while preventing runaway scores.
 */
export function normalise(value: number, fullScoreThreshold: number): number {
  if (value <= 0) return 0;
  if (value >= fullScoreThreshold) return 100;
  return Math.round(Math.sqrt(value / fullScoreThreshold) * 100);
}

/**
 * Compute a single axis score (0–100) from category-level input.
 */
export function computeAxisScore(input: CategoryInput): number {
  const missionScore = normalise(input.missionsCompleted, MISSIONS_FULL_SCORE);
  const ratingScore = Math.round((input.avgRating / 5) * 100);
  const certScore = normalise(input.certifications, CERTS_FULL_SCORE);
  const ageScore = normalise(input.accountAgeMonths, AGE_FULL_SCORE_MONTHS);

  const composite =
    missionScore * WEIGHT_MISSIONS +
    ratingScore * WEIGHT_RATING +
    certScore * WEIGHT_CERTS +
    ageScore * WEIGHT_AGE;

  return Math.min(100, Math.round(composite));
}

/**
 * Generate the complete Skill DNA object from per-category inputs.
 */
export function generateSkillDna(
  inputs: Partial<Record<SkillCategory, CategoryInput>>,
  accountAgeMonths: number,
): SkillDnaValues {
  const dna: SkillDnaValues = {
    tech: 0,
    design: 0,
    education: 0,
    home: 0,
    health: 0,
    music: 0,
    culinary: 0,
    sport: 0,
    legal: 0,
    other: 0,
  };

  for (const category of SKILL_CATEGORIES) {
    const input = inputs[category];
    if (input) {
      dna[category] = computeAxisScore({ ...input, accountAgeMonths });
    } else {
      /* Categories with no activity still get a tiny age-based score
         so the radar chart never looks completely empty */
      dna[category] = normalise(accountAgeMonths, AGE_FULL_SCORE_MONTHS) > 10
        ? Math.round(normalise(accountAgeMonths, AGE_FULL_SCORE_MONTHS) * 0.05)
        : 0;
    }
  }

  return dna;
}

/* ------------------------------------------------------------------ */
/*  Comparison / Squad matching                                        */
/* ------------------------------------------------------------------ */

/**
 * Compare two Skill DNA profiles and return distance + complementarity.
 * Used by Skill Squads to recommend complementary team members.
 */
export function compareSkillDna(
  dnaA: SkillDnaValues,
  dnaB: SkillDnaValues,
): DnaComparisonResult {
  const deltas = {} as Record<SkillCategory, number>;
  let sumSquaredDiff = 0;
  let complementaritySum = 0;
  const complementaryCategories: SkillCategory[] = [];

  for (const cat of SKILL_CATEGORIES) {
    const diff = dnaA[cat] - dnaB[cat];
    deltas[cat] = diff;
    sumSquaredDiff += diff * diff;

    /* Complementarity: B fills A's gap if B is strong where A is weak */
    if (dnaA[cat] < 40 && dnaB[cat] >= 60) {
      complementaritySum += dnaB[cat] - dnaA[cat];
      complementaryCategories.push(cat);
    }
  }

  const distance = Math.round(Math.sqrt(sumSquaredDiff));
  const maxPossibleComplementarity = SKILL_CATEGORIES.length * 100;
  const complementarity = Math.min(
    100,
    Math.round((complementaritySum / maxPossibleComplementarity) * 100 * 5),
  );

  return { distance, complementarity, deltas, complementaryCategories };
}

/* ------------------------------------------------------------------ */
/*  Helpers for visualisation                                          */
/* ------------------------------------------------------------------ */

/**
 * Return the dominant category (highest score).
 * Used to determine the primary colour of the DNA badge.
 */
export function getDominantCategory(dna: SkillDnaValues): SkillCategory {
  let max = -1;
  let dominant: SkillCategory = 'other';
  for (const cat of SKILL_CATEGORIES) {
    if (dna[cat] > max) {
      max = dna[cat];
      dominant = cat;
    }
  }
  return dominant;
}

/**
 * Convert a DNA object to an ordered array suitable for radar chart rendering.
 */
export function dnaToRadarData(dna: SkillDnaValues): Array<{
  category: SkillCategory;
  value: number;
  color: string;
  label: string;
}> {
  return SKILL_CATEGORIES.map((cat) => ({
    category: cat,
    value: dna[cat],
    color: CATEGORY_COLORS[cat],
    label: cat.charAt(0).toUpperCase() + cat.slice(1),
  }));
}

/**
 * Compute an overall "DNA strength" — a single 0–100 number
 * representing the breadth and depth of a user's skill portfolio.
 */
export function computeDnaStrength(dna: SkillDnaValues): number {
  const values = SKILL_CATEGORIES.map((c) => dna[c]);
  const avg = values.reduce((s, v) => s + v, 0) / values.length;
  const nonZeroCount = values.filter((v) => v > 0).length;
  const breadthBonus = (nonZeroCount / SKILL_CATEGORIES.length) * 20;
  return Math.min(100, Math.round(avg + breadthBonus));
}

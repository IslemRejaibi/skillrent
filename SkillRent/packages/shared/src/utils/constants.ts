export const SKILL_CATEGORIES = [
  'tech',
  'design',
  'education',
  'home',
  'health',
  'music',
  'culinary',
  'sport',
  'legal',
  'other',
] as const;

export const SKILL_CATEGORY_COLORS: Record<string, string> = {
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

export const LEAGUE_TIERS = ['bronze', 'silver', 'gold', 'diamond', 'legend'] as const;

export const LEAGUE_THRESHOLDS = {
  bronze: 0,
  silver: 6,
  gold: 16,
  diamond: 31,
  legend: Infinity,
} as const;

export const TRUST_BADGE_THRESHOLDS = {
  none: 0,
  trusted: 70,
  top_skillee: 85,
  elite: 95,
} as const;

export const SURGE_MULTIPLIERS = {
  normal: 1.0,
  moderate: 1.2,
  high: 1.5,
  critical: 2.0,
  max: 2.5,
} as const;

export const ECO_CATEGORIES_MULTIPLIER = {
  home: 1.5,
  education: 1.3,
  other: 1.2,
} as const;

export const FLASH_MONTHLY_LIMIT = 3;
export const INSTANT_MATCH_TIMEOUT_MINUTES = 5;
export const INSTANT_MATCH_RADIUS_EXPANSION_KM = 5;
export const SQUAD_ACCEPT_TIMEOUT_MINUTES = 10;
export const EVALUATION_TRIGGER_MINUTES = 30;
export const STREAM_MAX_DURATION_HOURS = 2;
export const LEGACY_REVENUE_SHARE_PCT = 8;
export const AVAILABLE_NOW_TIMEOUT_HOURS = 4;

export const API_VERSION = 'v1';
export const API_BASE = `/api/${API_VERSION}`;

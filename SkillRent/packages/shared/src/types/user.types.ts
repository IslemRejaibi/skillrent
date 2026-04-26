export type UserRole = 'skillee' | 'seeker' | 'both' | 'admin';

export type LeagueTier = 'bronze' | 'silver' | 'gold' | 'diamond' | 'legend';

export type TrustBadge = 'none' | 'trusted' | 'top_skillee' | 'elite';

export interface GeoLocation {
  type: 'Point';
  coordinates: [number, number]; // [lng, lat]
}

export interface TrustScore {
  total: number;
  reliability: number;
  reactivity: number;
  quality: number;
  punctuality: number;
  loyalty: number;
  verification: number;
  badge: TrustBadge;
  lastUpdated: string;
}

export interface SkillDNA {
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
  generatedAt: string;
  version: number;
}

export interface AvailabilitySlot {
  day: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  startHour: number;
  endHour: number;
}

export interface Availability {
  isAvailableNow: boolean;
  availableUntil?: string;
  schedule: AvailabilitySlot[];
  vacationMode: boolean;
  vacationMessage?: string;
  vacationUntil?: string;
  dynamicRadiusMorning?: number;
  dynamicRadiusEvening?: number;
  doNotDisturbStart?: number;
  doNotDisturbEnd?: number;
  isEnRoute: boolean;
}

export interface UserSkill {
  category: SkillCategory;
  name: string;
  level: number; // 1-5
  yearsOfExperience?: number;
}

export type SkillCategory =
  | 'tech'
  | 'design'
  | 'education'
  | 'home'
  | 'health'
  | 'music'
  | 'culinary'
  | 'sport'
  | 'legal'
  | 'other';

export interface UserStats {
  missionsCompleted: number;
  missionsAsSeeker: number;
  averageRating: number;
  responseRate: number;
  avgResponseTimeMinutes: number;
  memberSince: string;
  streakDays: number;
  ecoScoreKg: number;
  totalEarnings: number;
  repeatClientRate: number;
}

export interface SolidaritySettings {
  enabled: boolean;
  percentage: 5 | 10 | 15;
}

export interface IUser {
  _id: string;
  email: string;
  username: string;
  displayName: string;
  avatar: string;
  role: UserRole;
  bio?: string;
  skills: UserSkill[];
  location: {
    address?: string;
    coordinates: GeoLocation;
    radius: number;
    digitalOnly: boolean;
  };
  trustScore: TrustScore;
  skillDna: SkillDNA;
  league: LeagueTier;
  leaguePoints: number;
  skillCoins: number;
  timeCoins: number;
  isVerified: boolean;
  isGhost: boolean;
  isSuspended: boolean;
  availability: Availability;
  solidarity: SolidaritySettings;
  followedBy: string[];
  following: string[];
  googleId?: string;
  appleId?: string;
  fcmToken?: string;
  webPushSubscription?: object;
  preferredLanguage: 'en' | 'fr' | 'ar';
  notificationPreferences: NotificationPreferences;
  stats: UserStats;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferences {
  newMissionNearby: boolean;
  messageReceived: boolean;
  missionAccepted: boolean;
  reviewReceived: boolean;
  questCompleted: boolean;
  leaguePromotion: boolean;
  helpFlashAlert: boolean;
  skillStreamStarted: boolean;
  prophecyAlert: boolean;
  surgeAlert: boolean;
  squadInvite: boolean;
  morningDigest: boolean;
  weeklySummary: boolean;
  smartScheduled: boolean;
  streakReminder: boolean;
}

export interface PublicUser {
  _id: string;
  username: string;
  displayName: string;
  avatar: string;
  role: UserRole;
  bio?: string;
  skills: UserSkill[];
  trustScore: TrustScore;
  skillDna: SkillDNA;
  league: LeagueTier;
  isVerified: boolean;
  location: {
    radius: number;
    digitalOnly: boolean;
  };
  availability: Pick<Availability, 'isAvailableNow' | 'vacationMode' | 'isEnRoute'>;
  stats: UserStats;
  distance?: number;
  createdAt: string;
}

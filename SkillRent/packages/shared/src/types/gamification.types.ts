import { SkillCategory } from './user.types';

export type AchievementType =
  | 'early_adopter'
  | 'speed_responder'
  | 'perfect_week'
  | 'skill_mentor'
  | 'community_builder'
  | 'eco_champion'
  | 'squad_captain'
  | 'prophecy_master'
  | 'stream_star'
  | 'skill_grandfather'
  | 'mission_solidaire'
  | 'planificateur_expert'
  | 'streak_7'
  | 'streak_30'
  | 'streak_100';

export interface IAchievement {
  _id: string;
  userId: string;
  type: AchievementType;
  metadata?: Record<string, unknown>;
  earnedAt: string;
}

export interface IQuest {
  _id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'seasonal';
  requirement: {
    action: string;
    count: number;
    category?: SkillCategory;
  };
  reward: {
    skillCoins: number;
    timeCoins?: number;
    achievementType?: AchievementType;
  };
  season?: string;
  isActive: boolean;
  expiresAt?: string;
}

export interface IUserQuest {
  _id: string;
  userId: string;
  questId: string;
  quest: IQuest;
  progress: number;
  isCompleted: boolean;
  completedAt?: string;
  assignedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  league: string;
  leaguePoints: number;
  missionsCompleted: number;
  trustScore: number;
  streakDays: number;
}

export interface WeeklyWrapped {
  userId: string;
  weekStart: string;
  weekEnd: string;
  missionsCompleted: number;
  earningsTotal: number;
  topCategory: SkillCategory;
  avgRating: number;
  newAchievements: AchievementType[];
  leagueProgress: number;
  ecoContribution: number;
  skillCoinsEarned: number;
  streakDays: number;
  shareImageUrl?: string;
}

export interface ChallengeSubmission {
  _id: string;
  userId: string;
  mediaUrl: string;
  description?: string;
  votes: string[];
  voteWeight: number;
  createdAt: string;
}

export interface IChallenge {
  _id: string;
  title: string;
  description: string;
  category: SkillCategory;
  type: 'solo' | 'collab' | 'live';
  startDate: string;
  submissionDeadline: string;
  voteDeadline: string;
  endDate: string;
  submissions: ChallengeSubmission[];
  winnerId?: string;
  sponsorId?: string;
  sponsorName?: string;
  prize: {
    skillCoins: number;
    badge?: AchievementType;
    featuredDays?: number;
    customPrize?: string;
  };
  isActive: boolean;
  createdAt: string;
}

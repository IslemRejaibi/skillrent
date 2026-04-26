import { SkillCategory } from './user.types';

export type MissionStatus =
  | 'open'
  | 'matched'
  | 'inProgress'
  | 'completed'
  | 'cancelled'
  | 'expired';

export type MissionUrgency = 'urgent' | 'today' | 'week' | 'planned';

export type BudgetType = 'fixed' | 'hourly';

export type MissionType = 'standard' | 'squad' | 'swap' | 'flash' | 'future' | 'legacy';

export interface MissionBudget {
  amount: number;
  currency: string;
  type: BudgetType;
  surgeMultiplier: number;
  effectiveAmount: number;
}

export interface SwapOffer {
  skillOffered: string;
  estimatedHours: number;
  timeCoins?: number;
}

export interface SquadRequirement {
  category: SkillCategory;
  description: string;
  assignedSkillee?: string;
  isConfirmed: boolean;
}

export interface IMission {
  _id: string;
  seekerId: string;
  title: string;
  description: string;
  category: SkillCategory;
  urgency: MissionUrgency;
  missionType: MissionType;
  budget: MissionBudget;
  location: {
    address?: string;
    coordinates: {
      type: 'Point';
      coordinates: [number, number];
    };
    isRemote: boolean;
  };
  status: MissionStatus;
  acceptedBy?: string;
  squadRequirements?: SquadRequirement[];
  squadMembers?: string[];
  expiresAt: string;
  viewCount: number;
  viewerCount: number;
  isFlash: boolean;
  isSwap: boolean;
  swapOffer?: SwapOffer;
  isSurge: boolean;
  surgeMultiplier?: number;
  photoUrl?: string;
  aiAnalysis?: {
    suggestedCategory: SkillCategory;
    extractedBudget?: number;
    suggestedUrgency: MissionUrgency;
    isSquadRecommended: boolean;
    matchedSkilleeIds: string[];
  };
  ecoScore?: number;
  isSolidarity: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MissionCard
  extends Pick<
    IMission,
    | '_id'
    | 'title'
    | 'category'
    | 'urgency'
    | 'missionType'
    | 'budget'
    | 'status'
    | 'viewerCount'
    | 'isFlash'
    | 'isSwap'
    | 'isSurge'
    | 'surgeMultiplier'
    | 'isSolidarity'
    | 'expiresAt'
    | 'createdAt'
  > {
  distance?: number;
  seeker: {
    _id: string;
    username: string;
    displayName: string;
    avatar: string;
    trustScore: { total: number; badge: string };
  };
}

export interface MissionFilters {
  category?: SkillCategory;
  maxDistance?: number;
  minBudget?: number;
  maxBudget?: number;
  urgency?: MissionUrgency;
  availableNow?: boolean;
  isSwap?: boolean;
  isSquad?: boolean;
  isSurge?: boolean;
  lat?: number;
  lng?: number;
  page?: number;
  limit?: number;
}

export type LegacyProgramStatus = 'draft' | 'active' | 'completed' | 'suspended';

export interface LegacyMilestone {
  order: number;
  title: string;
  description: string;
  isCompleted: boolean;
  completedAt?: string;
}

export interface LegacyEnrollment {
  apprenticeId: string;
  enrolledAt: string;
  completedAt?: string;
  progressPct: number;
  milestones: LegacyMilestone[];
  currentMissionsCount: number;
  mentorEarningsFromApprentice: number;
}

export interface ISkillLegacy {
  _id: string;
  mentorId: string;
  category: string;
  title: string;
  description: string;
  durationWeeks: number;
  price: number;
  maxApprentices: number;
  currentApprentices: LegacyEnrollment[];
  status: LegacyProgramStatus;
  revenueSharePct: number;
  revenueShareMonths: number;
  totalPassiveEarnings: number;
  rating?: number;
  reviewCount: number;
  createdAt: string;
}

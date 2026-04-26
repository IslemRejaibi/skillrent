import { SkillCategory } from './user.types';

export type SquadStatus = 'forming' | 'active' | 'completed' | 'cancelled';

export interface SquadMember {
  userId: string;
  category: SkillCategory;
  status: 'pending' | 'accepted' | 'declined';
  subtaskStatus: 'notStarted' | 'inProgress' | 'done';
  subtaskDescription?: string;
  earnings?: number;
}

export interface ISquad {
  _id: string;
  missionId: string;
  seekerId: string;
  members: SquadMember[];
  status: SquadStatus;
  totalBudget: number;
  roomId: string;
  savedBySeeker: boolean;
  squadTrustScore: number;
  createdAt: string;
  updatedAt: string;
}

import { SkillCategory } from './user.types';

export interface CertQuestion {
  _id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface ICertification {
  _id: string;
  title: string;
  category: SkillCategory;
  description: string;
  questions: CertQuestion[];
  createdBy: string;
  approvedBy: string[];
  passMark: number;
  isActive: boolean;
  attemptCount: number;
  passCount: number;
  microCourseUrl?: string;
  microCourseType?: 'video' | 'text';
  liveCertEnabled: boolean;
  createdAt: string;
}

export interface IUserCertification {
  _id: string;
  userId: string;
  certificationId: string;
  certification: ICertification;
  score: number;
  passed: boolean;
  attemptCount: number;
  lastAttemptAt: string;
  passedAt?: string;
  certificatePdfUrl?: string;
  addedToPassport: boolean;
  createdAt: string;
}

export interface LiveCertSlot {
  _id: string;
  certificationId: string;
  expertId: string;
  scheduledAt: string;
  maxParticipants: number;
  participants: string[];
  status: 'available' | 'full' | 'completed' | 'cancelled';
  streamRoomId?: string;
}

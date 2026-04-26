export type FutureStatus = 'open' | 'booked' | 'completed' | 'cancelled' | 'rescheduled';

export interface ISkillFuture {
  _id: string;
  type: 'seeker_request' | 'skillee_slot';
  seekerId?: string;
  skilleeId?: string;
  category: string;
  description: string;
  scheduledDate: string;
  durationHours: number;
  priceLocked: number;
  currency: string;
  discountPct: number;
  status: FutureStatus;
  contractPdfUrl?: string;
  rescheduledOnce: boolean;
  cancellationDeadline: string;
  createdAt: string;
}

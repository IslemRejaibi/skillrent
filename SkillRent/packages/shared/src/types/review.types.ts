export interface ReviewDimensions {
  punctuality: number;
  quality: number;
  communication: number;
  valueForMoney: number;
  respect: number;
  overall: number;
}

export interface SeekerReviewDimensions {
  seriousness: number;
  communication: number;
  respect: number;
  wouldWorkAgain: number;
}

export interface IReview {
  _id: string;
  missionId: string;
  reviewerId: string;
  revieweeId: string;
  reviewerRole: 'seeker' | 'skillee';
  dimensions: ReviewDimensions | SeekerReviewDimensions;
  text: string;
  photos: string[];
  showcasePhotoUrl?: string;
  showcaseApproved: boolean;
  reply?: string;
  repliedAt?: string;
  isFlagged: boolean;
  flagReason?: string;
  isVerified: boolean;
  sentimentScore?: number;
  isSuspect: boolean;
  createdAt: string;
}

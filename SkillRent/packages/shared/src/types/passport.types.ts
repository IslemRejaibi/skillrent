export interface SkillPassportData {
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  trustScore: number;
  trustDimensions: Record<string, number>;
  skillDnaImageUrl: string;
  skillDnaValues: Record<string, number>;
  topSkills: { name: string; category: string; level: number; missions: number }[];
  certifications: { title: string; category: string; passedAt: string }[];
  stats: {
    missionsCompleted: number;
    avgRating: number;
    memberSince: string;
    leagueTier: string;
    streakDays: number;
    ecoScoreKg: number;
  };
  badges: string[];
  verificationHash: string;
  issuedAt: string;
  version: number;
  publicUrl: string;
  qrCodeUrl: string;
  pdfUrl?: string;
  accessLog: { viewedAt: string; anonymous: boolean }[];
}

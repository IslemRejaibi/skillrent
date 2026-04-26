/**
 * Passport Service
 * Generates and verifies Skill Passport documents.
 */
import crypto from 'crypto';
import { UserModel as User } from '../models/User.model';
import { logger } from '../config/logger';

export interface PassportData {
  username: string;
  displayName: string;
  avatar: string;
  memberSince: string;
  skillDna: Record<string, number>;
  trustScore: { total: number; reliability: number; reactivity: number; quality: number; punctuality: number; loyalty: number; verification: number };
  skills: Array<{ category: string; level: number; missionsCount: number }>;
  certifications: string[];
  stats: { missionsCompleted: number; avgRating: number; totalReviews: number };
  badges: string[];
  hash: string;
  generatedAt: string;
  verificationUrl: string;
}

function generatePassportHash(data: Omit<PassportData, 'hash' | 'verificationUrl'>): string {
  const payload = JSON.stringify(data);
  return crypto.createHmac('sha256', process.env.JWT_SECRET || 'secret').update(payload).digest('hex');
}

export async function generatePassport(userId: string): Promise<PassportData | null> {
  try {
    const user = await User.findById(userId).lean();
    if (!user) return null;

    const data: any = {
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar || '',
      memberSince: (user as any).createdAt?.toISOString?.() || new Date().toISOString(),
      skillDna: (user as any).skillDna || {},
      trustScore: (user as any).trustScore || { total: 0 },
      skills: (user as any).skills || [],
      certifications: [],
      stats: { missionsCompleted: 0, avgRating: 0, totalReviews: 0 },
      badges: [],
      generatedAt: new Date().toISOString(),
    };

    data.hash = generatePassportHash(data);
    data.verificationUrl = `${process.env.CLIENT_URL || 'https://skillrent.app'}/passport/verify/${data.hash}`;

    return data as PassportData;
  } catch (err) {
    logger.error('Passport generation failed', { err, userId });
    return null;
  }
}

export function verifyPassportHash(passportData: PassportData): boolean {
  const { hash, verificationUrl, ...rest } = passportData;
  const computed = generatePassportHash(rest as any);
  return computed === hash;
}

export async function getPassportByUsername(username: string): Promise<PassportData | null> {
  const user = await User.findOne({ username }).lean();
  if (!user) return null;
  return generatePassport((user as any)._id.toString());
}

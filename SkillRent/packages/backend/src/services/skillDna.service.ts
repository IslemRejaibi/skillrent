import { UserModel } from '../models/User.model';
import { ReviewModel } from '../models/Review.model';
import { MissionModel } from '../models/Mission.model';
import { UserCertificationModel } from '../models/Certification.model';
import { SKILL_CATEGORIES } from '@skill-rent/shared';
import { cache } from '../config/redis';

export const skillDnaService = {
  async regenerate(userId: string): Promise<Record<string, number>> {
    const cacheKey = `dna:${userId}`;

    const [user, missions, certifications] = await Promise.all([
      UserModel.findById(userId).select('skills trustScore'),
      MissionModel.find({ acceptedBy: userId, status: 'completed' }).select('category').lean(),
      UserCertificationModel.find({ userId, passed: true }).populate('certificationId', 'category').lean(),
    ]);

    if (!user) return {};

    const dna: Record<string, number> = Object.fromEntries(SKILL_CATEGORIES.map((c) => [c, 0]));

    // Base from skills
    user.skills.forEach((skill) => {
      const cat = skill.category as string;
      if (cat in dna) dna[cat] = Math.max(dna[cat], skill.level * 20);
    });

    // Boost from completed missions
    missions.forEach((m) => {
      if (m.category in dna) dna[m.category] = Math.min(100, dna[m.category] + 5);
    });

    // Boost from certifications
    certifications.forEach((cert) => {
      const certDoc = cert.certificationId as { category?: string } | null;
      const cat = certDoc?.category;
      if (cat && cat in dna) dna[cat] = Math.min(100, dna[cat] + 15);
    });

    // Trust score boosts dominant categories
    const trustBoost = (user.trustScore.quality / 100) * 10;
    Object.keys(dna).forEach((k) => {
      if (dna[k] > 0) dna[k] = Math.min(100, dna[k] + trustBoost);
    });

    const version = (user.skillDna?.version || 0) + 1;
    await UserModel.findByIdAndUpdate(userId, {
      skillDna: { ...Object.fromEntries(Object.entries(dna).map(([k, v]) => [k, Math.round(v)])), generatedAt: new Date(), version },
    });

    await cache.del(cacheKey);
    return dna;
  },

  async getComparison(userAId: string, userBId: string): Promise<{ complementarityScore: number; missingCategories: string[]; overlap: string[] }> {
    const [userA, userB] = await Promise.all([
      UserModel.findById(userAId).select('skillDna'),
      UserModel.findById(userBId).select('skillDna'),
    ]);

    if (!userA || !userB) return { complementarityScore: 0, missingCategories: [], overlap: [] };

    const dnaA = userA.skillDna as unknown as Record<string, number>;
    const dnaB = userB.skillDna as unknown as Record<string, number>;

    const overlap: string[] = [];
    const missingCategories: string[] = [];
    let complementarityScore = 0;

    SKILL_CATEGORIES.forEach((cat) => {
      const a = dnaA[cat] || 0;
      const b = dnaB[cat] || 0;
      if (a > 20 && b > 20) overlap.push(cat);
      if (a > 20 && b < 10) missingCategories.push(cat);
      if (a > 20 !== b > 20) complementarityScore += 10;
    });

    return { complementarityScore: Math.min(100, complementarityScore), missingCategories, overlap };
  },
};

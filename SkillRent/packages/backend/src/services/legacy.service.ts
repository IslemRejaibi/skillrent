/**
 * Skill Legacy Service
 * Intergenerational skill transmission programs.
 */
import { SkillLegacyModel as LegacyProgram } from '../models/SkillLegacy.model';
import { UserModel as User } from '../models/User.model';
import { logger } from '../config/logger';

export async function createProgram(mentorId: string, data: {
  category: string; title: string; description: string;
  durationWeeks: number; price: number;
  revenueSharePct?: number; revenueShareMonths?: number;
}): Promise<any> {
  const program = await LegacyProgram.create({
    mentorId,
    category: data.category,
    title: data.title,
    description: data.description,
    durationWeeks: data.durationWeeks,
    price: data.price,
    revenueSharePct: data.revenueSharePct || 8,
    revenueShareMonths: data.revenueShareMonths || 6,
    status: 'active',
    enrollments: [],
  });

  logger.info(`Legacy program created: ${program._id} by mentor ${mentorId}`);
  return program;
}

export async function enrollLearner(programId: string, learnerId: string): Promise<boolean> {
  const program = await LegacyProgram.findById(programId);
  if (!program) return false;
  if (program.enrollments.length >= program.maxApprentices) return false;

  program.enrollments.push({
    apprenticeId: learnerId as any,
    enrolledAt: new Date(),
    progressPct: 0,
    milestones: [],
    currentMissionsCount: 0,
    mentorEarningsFromApprentice: 0,
  } as any);

  if (program.enrollments.length >= program.maxApprentices) program.status = 'full' as any;
  await program.save();

  return true;
}

export async function updateMilestoneProgress(programId: string, learnerId: string, _milestoneOrder: number): Promise<boolean> {
  const program = await LegacyProgram.findById(programId);
  if (!program) return false;

  const enrollment = program.enrollments.find((e: any) => e.apprenticeId?.toString() === learnerId);
  if (!enrollment) return false;

  const totalMilestones = enrollment.milestones.length || 1;
  enrollment.progressPct = Math.min(100, Math.round(enrollment.progressPct + (100 / totalMilestones)));

  if (enrollment.progressPct >= 100) enrollment.completedAt = new Date();
  await program.save();
  return true;
}

export async function getPrograms(filters: { category?: string; mentorId?: string } = {}): Promise<any[]> {
  const query: any = { status: { $in: ['active', 'full'] } };
  if (filters.category) query.category = filters.category;
  if (filters.mentorId) query.mentorId = filters.mentorId;

  return LegacyProgram.find(query)
    .populate('mentorId', 'username displayName avatar trustScore')
    .sort({ createdAt: -1 })
    .lean();
}

export async function getMentorEarnings(mentorId: string): Promise<{ total: number; programCount: number }> {
  const programs = await LegacyProgram.find({ mentorId }).select('totalPassiveEarnings').lean();
  const total = programs.reduce((sum: number, p: any) => sum + (p.totalPassiveEarnings || 0), 0);
  return { total, programCount: programs.length };
}

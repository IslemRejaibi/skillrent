/**
 * Skill Future Service
 * Forward booking — lock a Skillee at today's rate for a future date.
 */
import { SkillFutureModel as SkillFuture } from '../models/SkillFuture.model';
import { logger } from '../config/logger';

export async function createFutureSlot(skilleeId: string, data: {
  category: string; description: string; scheduledAt: Date;
  duration: number; price: number; discountPercent?: number;
}): Promise<any> {
  const budget = data.discountPercent
    ? parseFloat((data.price * (1 - data.discountPercent / 100)).toFixed(2))
    : data.price;

  const future = await SkillFuture.create({
    skilleeId,
    category: data.category,
    description: data.description,
    scheduledAt: data.scheduledAt,
    duration: data.duration,
    budget: { amount: budget, lockedAt: new Date(), surgeProtected: true },
    status: 'open',
    cancellationDeadline: new Date(data.scheduledAt.getTime() - 48 * 60 * 60 * 1000),
  });

  logger.info(`Future slot created: ${future._id} by Skillee ${skilleeId}`);
  return future;
}

export async function bookFuture(futureId: string, seekerId: string): Promise<any> {
  const future = await SkillFuture.findOneAndUpdate(
    { _id: futureId, status: 'open' },
    { seekerId, status: 'booked' },
    { new: true },
  );
  return future;
}

export async function rescheduleFuture(futureId: string, newDate: Date): Promise<any> {
  return SkillFuture.findOneAndUpdate(
    { _id: futureId, status: 'booked' },
    { scheduledAt: newDate, status: 'rescheduled', cancellationDeadline: new Date(newDate.getTime() - 48 * 3600000) },
    { new: true },
  );
}

export async function cancelFuture(futureId: string): Promise<any> {
  return SkillFuture.findByIdAndUpdate(futureId, { status: 'cancelled' }, { new: true });
}

export async function getUserFutures(userId: string): Promise<any[]> {
  return SkillFuture.find({ $or: [{ seekerId: userId }, { skilleeId: userId }] })
    .sort({ scheduledAt: 1 })
    .lean();
}

export async function getAvailableFutures(filters: { category?: string; lat?: number; lng?: number } = {}): Promise<any[]> {
  const query: any = { status: 'open', scheduledAt: { $gte: new Date() } };
  if (filters.category) query.category = filters.category;
  return SkillFuture.find(query).populate('skilleeId', 'username displayName avatar trustScore').sort({ scheduledAt: 1 }).lean();
}

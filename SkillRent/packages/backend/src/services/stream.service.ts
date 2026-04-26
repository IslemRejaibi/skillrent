/**
 * Skill Stream Service
 * Manages live skill broadcasting sessions.
 */
import { SkillStreamModel as SkillStream } from '../models/SkillStream.model';
import { logger } from '../config/logger';

export async function startStream(skilleeId: string, title: string, category: string): Promise<any> {
  const stream = await SkillStream.create({
    skilleeId, title, category, status: 'live',
    viewerCount: 0, peakViewers: 0, totalTips: 0,
    startedAt: new Date(),
  });
  logger.info(`Stream started: ${stream._id} by ${skilleeId}`);
  return stream;
}

export async function endStream(streamId: string): Promise<any> {
  const stream = await SkillStream.findById(streamId);
  if (!stream) return null;
  stream.status = 'ended';
  stream.endedAt = new Date();
  stream.duration = Math.round((stream.endedAt.getTime() - stream.startedAt.getTime()) / 60000);
  await stream.save();
  return stream;
}

export async function updateViewerCount(streamId: string, count: number): Promise<void> {
  await SkillStream.findByIdAndUpdate(streamId, {
    viewerCount: count,
    $max: { peakViewers: count },
  });
}

export async function addTip(streamId: string, amount: number): Promise<void> {
  await SkillStream.findByIdAndUpdate(streamId, { $inc: { totalTips: amount } });
}

export async function getLiveStreams(): Promise<any[]> {
  return SkillStream.find({ status: 'live' })
    .populate('skilleeId', 'username displayName avatar trustScore')
    .sort({ viewerCount: -1 })
    .lean();
}

export async function getUserStreams(userId: string): Promise<any[]> {
  return SkillStream.find({ skilleeId: userId, status: 'ended' })
    .sort({ startedAt: -1 })
    .limit(20)
    .lean();
}

export async function getStreamById(streamId: string): Promise<any> {
  return SkillStream.findById(streamId).populate('skilleeId', 'username displayName avatar trustScore').lean();
}

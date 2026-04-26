/**
 * Squad Service
 * Manages Skill Squad creation, formation, and lifecycle.
 */
import { SquadModel as Squad } from '../models/Squad.model';
import { MissionModel as Mission } from '../models/Mission.model';
import { ConversationModel as Conversation } from '../models/Conversation.model';
import { logger } from '../config/logger';

export async function createSquad(missionId: string, seekerId: string, memberUserIds: string[], totalBudget: number): Promise<any> {
  const paymentPerMember = parseFloat((totalBudget / memberUserIds.length).toFixed(2));

  const conversation = await Conversation.create({
    participants: [seekerId, ...memberUserIds],
    isSquadRoom: true,
  });

  const squad = await Squad.create({
    missionId,
    seekerId,
    members: memberUserIds.map((uid) => ({
      userId: uid, role: 'member', subTask: '', status: 'pending', payment: paymentPerMember,
    })),
    room: { conversationId: conversation._id },
    status: 'forming',
    totalBudget,
    paymentSplit: memberUserIds.map((uid) => ({ userId: uid, amount: paymentPerMember })),
  });

  await Mission.findByIdAndUpdate(missionId, { isSquad: true, squadId: squad._id });
  await Conversation.findByIdAndUpdate(conversation._id, { squadId: squad._id });

  logger.info(`Squad created: ${squad._id} for mission ${missionId}`);
  return squad;
}

export async function acceptSquadInvite(squadId: string, userId: string): Promise<boolean> {
  const result = await Squad.findOneAndUpdate(
    { _id: squadId, 'members.userId': userId, 'members.status': 'pending' },
    { $set: { 'members.$.status': 'accepted' } },
    { new: true },
  );
  if (!result) return false;

  const allAccepted = result.members.every((m: any) => m.status === 'accepted');
  if (allAccepted) {
    await Squad.findByIdAndUpdate(squadId, { status: 'active' });
    await Mission.findByIdAndUpdate(result.missionId, { status: 'inProgress' });
  }
  return true;
}

export async function completeSquad(squadId: string): Promise<boolean> {
  const squad = await Squad.findByIdAndUpdate(squadId, { status: 'completed' }, { new: true });
  if (!squad) return false;
  await Mission.findByIdAndUpdate(squad.missionId, { status: 'completed' });
  return true;
}

export async function getUserSquads(userId: string): Promise<any[]> {
  return Squad.find({ $or: [{ seekerId: userId }, { 'members.userId': userId }] })
    .populate('missionId', 'title category budget')
    .sort({ createdAt: -1 })
    .lean();
}

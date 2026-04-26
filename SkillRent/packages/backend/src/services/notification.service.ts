import { NotificationModel } from '../models/Notification.model';
import { sendPushToUser, sendPushToMany } from '../utils/push';
import { getSocketServer } from '../socket/socket';
import { IMissionDocument } from '../models/Mission.model';

export const notificationService = {
  async createAndSend(
    userId: string,
    type: string,
    title: string,
    body: string,
    data?: Record<string, unknown>
  ): Promise<void> {
    const notification = await NotificationModel.create({ userId, type, title, body, data });
    await sendPushToUser(userId, { title, body, data: data as Record<string, string> });

    const io = getSocketServer();
    io?.to(`user:${userId}`).emit('notification_new', notification);
  },

  async notifyMissionNearby(mission: IMissionDocument, skilleeIds: string[]): Promise<void> {
    const title = 'New mission nearby';
    const body = `${mission.title} — ${mission.budget.effectiveAmount} ${mission.budget.currency}`;
    await Promise.all(
      skilleeIds.map((id) => this.createAndSend(id, 'new_mission_nearby', title, body, { missionId: mission.id }))
    );
  },

  async notifyMissionMatched(seekerId: string, missionId: string): Promise<void> {
    await this.createAndSend(seekerId, 'mission_accepted', 'Mission accepted!', 'A Skillee has accepted your mission.', { missionId });
  },

  async notifyMissionCancelled(userId: string, missionId: string): Promise<void> {
    await this.createAndSend(userId, 'mission_cancelled', 'Mission cancelled', 'The mission was cancelled.', { missionId });
  },

  async notifyFlashAlert(mission: IMissionDocument, skilleeIds: string[]): Promise<void> {
    const title = 'HELP FLASH nearby!';
    const body = `${mission.title} — urgent help needed`;
    await sendPushToMany(skilleeIds, { title, body, data: { missionId: mission.id, type: 'flash' } });

    const io = getSocketServer();
    skilleeIds.forEach((id) => io?.to(`user:${id}`).emit('mission_flash_alert', mission));
  },

  async notifyReviewReceived(userId: string, reviewerName: string): Promise<void> {
    await this.createAndSend(userId, 'review_received', 'New review', `${reviewerName} left you a review.`);
  },

  async notifyTrustScoreUpdated(userId: string, newScore: number): Promise<void> {
    const io = getSocketServer();
    io?.to(`user:${userId}`).emit('trust_score_updated', { total: newScore });
  },

  async markAllRead(userId: string): Promise<void> {
    await NotificationModel.updateMany({ userId, isRead: false }, { isRead: true });
  },

  async getForUser(userId: string, page = 1, limit = 20): Promise<{ notifications: unknown[]; unreadCount: number }> {
    const [notifications, unreadCount] = await Promise.all([
      NotificationModel.find({ userId }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      NotificationModel.countDocuments({ userId, isRead: false }),
    ]);
    return { notifications, unreadCount };
  },
};

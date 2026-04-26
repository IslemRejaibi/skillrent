import mongoose from 'mongoose';
import { ConversationModel } from '../models/Conversation.model';
import { MessageModel } from '../models/Message.model';
import { UserModel } from '../models/User.model';
import { AppError } from '../utils/AppError';
import { getSocketServer } from '../socket/socket';
import { aiService } from './ai.service';
import { notificationService } from './notification.service';

export const messagingService = {
  async getOrCreateConversation(participantIds: string[], missionId?: string): Promise<typeof ConversationModel.prototype> {
    const sortedIds = participantIds.map((id) => new mongoose.Types.ObjectId(id)).sort();
    let conv = await ConversationModel.findOne({ participants: { $all: sortedIds, $size: sortedIds.length }, ...(missionId ? { missionId } : {}) });
    if (!conv) {
      conv = await ConversationModel.create({
        participants: sortedIds,
        missionId: missionId ? new mongoose.Types.ObjectId(missionId) : undefined,
        unreadCount: sortedIds.map((id) => ({ userId: id, count: 0 })),
      });
    }
    return conv;
  },

  async getConversations(userId: string): Promise<unknown[]> {
    return ConversationModel.find({ participants: new mongoose.Types.ObjectId(userId) })
      .populate('participants', 'username displayName avatar availability.isAvailableNow trustScore')
      .sort({ updatedAt: -1 })
      .lean();
  },

  async getMessages(conversationId: string, userId: string, page = 1, limit = 50): Promise<unknown[]> {
    const conv = await ConversationModel.findById(conversationId);
    if (!conv || !conv.participants.some((p) => p.toString() === userId)) throw new AppError('Not authorized', 403);

    return MessageModel.find({ conversationId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('senderId', 'username displayName avatar')
      .lean();
  },

  async sendMessage(conversationId: string, senderId: string, content: string, type = 'text', extras: Record<string, unknown> = {}): Promise<typeof MessageModel.prototype> {
    const conv = await ConversationModel.findById(conversationId);
    if (!conv || !conv.participants.some((p) => p.toString() === senderId)) throw new AppError('Not authorized', 403);

    // Auto-translate if needed
    let translatedContent: string | undefined;
    const otherParticipants = conv.participants.filter((p) => p.toString() !== senderId);
    if (otherParticipants.length === 1) {
      const [sender, recipient] = await Promise.all([
        UserModel.findById(senderId).select('preferredLanguage'),
        UserModel.findById(otherParticipants[0]).select('preferredLanguage'),
      ]);
      if (sender && recipient && sender.preferredLanguage !== recipient.preferredLanguage) {
        translatedContent = await aiService.translateMessage(content, recipient.preferredLanguage).catch(() => undefined);
      }
    }

    const message = await MessageModel.create({
      conversationId,
      senderId,
      content,
      type,
      isTranslated: !!translatedContent,
      originalContent: translatedContent ? content : undefined,
      translatedContent,
      ...extras,
    });

    // Update conversation last message + unread counts
    await ConversationModel.findByIdAndUpdate(conversationId, {
      lastMessage: { content: content.slice(0, 100), senderId, type, createdAt: new Date() },
      $inc: Object.fromEntries(otherParticipants.map((p) => [`unreadCount.${conv.unreadCount.findIndex((u) => u.userId.toString() === p.toString())}.count`, 1])),
      updatedAt: new Date(),
    });

    const io = getSocketServer();
    io?.to(`conv:${conversationId}`).emit('new_message', message);

    // Push notification
    for (const participantId of otherParticipants) {
      await notificationService.createAndSend(participantId.toString(), 'message_received', 'New message', content.slice(0, 100), { conversationId });
    }

    return message;
  },

  async markRead(conversationId: string, userId: string): Promise<void> {
    const conv = await ConversationModel.findById(conversationId);
    if (!conv) return;
    const idx = conv.unreadCount.findIndex((u) => u.userId.toString() === userId);
    if (idx !== -1) {
      await ConversationModel.findByIdAndUpdate(conversationId, { [`unreadCount.${idx}.count`]: 0 });
    }
    await MessageModel.updateMany(
      { conversationId, senderId: { $ne: new mongoose.Types.ObjectId(userId) }, 'readBy.userId': { $ne: new mongoose.Types.ObjectId(userId) } },
      { $push: { readBy: { userId, readAt: new Date() } } }
    );
  },
};

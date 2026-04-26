import { Response } from 'express';
import { messagingService } from '../services/messaging.service';
import { catchAsync } from '../utils/catchAsync';
import { AuthRequest } from '../middleware/auth.middleware';

export const messagingController = {
  getConversations: catchAsync(async (req: AuthRequest, res: Response) => {
    const conversations = await messagingService.getConversations(req.user!.id);
    res.json({ success: true, data: conversations });
  }),

  getMessages: catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = req.query;
    const messages = await messagingService.getMessages(req.params.id, req.user!.id, Number(page) || 1, Number(limit) || 50);
    res.json({ success: true, data: messages });
  }),

  sendMessage: catchAsync(async (req: AuthRequest, res: Response) => {
    const { content, type, ...extras } = req.body;
    const message = await messagingService.sendMessage(req.params.id, req.user!.id, content, type, extras);
    res.status(201).json({ success: true, data: message });
  }),

  markRead: catchAsync(async (req: AuthRequest, res: Response) => {
    await messagingService.markRead(req.params.id, req.user!.id);
    res.json({ success: true });
  }),

  getOrCreateConversation: catchAsync(async (req: AuthRequest, res: Response) => {
    const { participantId, missionId } = req.body;
    const conv = await messagingService.getOrCreateConversation([req.user!.id, participantId], missionId);
    res.json({ success: true, data: conv });
  }),
};

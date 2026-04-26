import { Router } from 'express';
import { messagingController } from '../controllers/messaging.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/conversations', authenticate, messagingController.getConversations);
router.post('/conversations', authenticate, messagingController.getOrCreateConversation);
router.get('/conversations/:id/messages', authenticate, messagingController.getMessages);
router.post('/conversations/:id/messages', authenticate, messagingController.sendMessage);
router.patch('/conversations/:id/read', authenticate, messagingController.markRead);

export default router;

import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();
const adminOnly = [authenticate, requireRole('admin')];

router.get('/stats', ...adminOnly, adminController.getStats);
router.get('/users', ...adminOnly, adminController.getUsers);
router.patch('/users/:id', ...adminOnly, adminController.updateUser);
router.get('/missions/flagged', ...adminOnly, adminController.getFlaggedMissions);
router.get('/reviews/flagged', ...adminOnly, adminController.getFlaggedReviews);
router.post('/challenges', ...adminOnly, adminController.manageChallenges);
router.post('/certifications/:id', ...adminOnly, adminController.manageCertifications);

export default router;

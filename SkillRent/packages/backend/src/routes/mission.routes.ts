import { Router } from 'express';
import { missionController } from '../controllers/mission.controller';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';
import { missionLimiter, flashLimiter } from '../middleware/rateLimiter.middleware';
import { uploadImage } from '../middleware/upload.middleware';

const router = Router();

router.get('/', optionalAuth, missionController.getFeed);
router.post('/', authenticate, missionLimiter, uploadImage.single('photo'), missionController.createMission);
router.get('/nearby', optionalAuth, missionController.getNearby);
router.post('/flash', authenticate, flashLimiter, missionController.postFlash);
router.get('/:id', optionalAuth, missionController.getMission);
router.patch('/:id', authenticate, missionController.updateMission);
router.post('/:id/accept', authenticate, missionController.acceptMission);
router.post('/:id/complete', authenticate, missionController.completeMission);
router.post('/:id/cancel', authenticate, missionController.cancelMission);

export default router;

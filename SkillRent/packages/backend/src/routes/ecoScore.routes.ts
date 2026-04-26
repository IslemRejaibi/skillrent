import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ctrl from '../controllers/ecoScore.controller';
const router = Router();
router.get('/me', authenticate, ctrl.getMyEcoScore);
router.get('/zone', ctrl.getZoneEcoScore);
router.get('/platform', ctrl.getPlatformEcoScore);
router.get('/leaderboard', ctrl.getEcoLeaderboard);
export default router;

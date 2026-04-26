import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ctrl from '../controllers/surgeMode.controller';
const router = Router();
router.get('/zone', authenticate, ctrl.getZoneSurge);
router.get('/map', ctrl.getSurgeMapData);
router.get('/history', authenticate, ctrl.getSurgeHistoryData);
export default router;

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ctrl from '../controllers/prophecy.controller';
const router = Router();
router.get('/zone', authenticate, ctrl.getZoneProphecy);
router.get('/map', ctrl.getProphecyMap);
router.get('/category/:category', authenticate, ctrl.getCategoryProphecy);
export default router;

import { Router } from 'express';
import * as ctrl from '../controllers/pulse.controller';
const router = Router();
router.get('/embed/:lat/:lng', ctrl.getEmbedPulse);
router.get('/city/:citySlug', ctrl.getCityPulse);
router.get('/:lat/:lng', ctrl.getZonePulseData);
export default router;

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ctrl from '../controllers/certification.controller';
const router = Router();
router.get('/', ctrl.getCertifications);
router.get('/:id', ctrl.getCertification);
router.post('/:id/attempt', authenticate, ctrl.attemptCertification);
router.post('/', authenticate, ctrl.createCertification);
export default router;

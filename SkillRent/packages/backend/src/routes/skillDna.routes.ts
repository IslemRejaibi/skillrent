import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ctrl from '../controllers/skillDna.controller';
const router = Router();
router.get('/:userId', ctrl.getSkillDna);
router.post('/regenerate', authenticate, ctrl.regenerateDna);
router.get('/:userId/export', ctrl.exportDna);
router.post('/compare', authenticate, ctrl.compareDna);
export default router;

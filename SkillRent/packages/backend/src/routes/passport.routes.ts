import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ctrl from '../controllers/passport.controller';
const router = Router();
router.get('/verify/:hash', ctrl.verifyPassport);
router.get('/:username', ctrl.getPassport);
router.post('/generate', authenticate, ctrl.generatePassport);
export default router;

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ctrl from '../controllers/challenge.controller';
const router = Router();
router.get('/', ctrl.getChallenges);
router.get('/:id', ctrl.getChallenge);
router.post('/:id/submit', authenticate, ctrl.submitEntry);
router.post('/:id/vote/:submissionId', authenticate, ctrl.voteSubmission);
export default router;

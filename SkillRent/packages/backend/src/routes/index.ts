import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import missionRoutes from './mission.routes';
import messagingRoutes from './messaging.routes';
import reviewRoutes from './review.routes';
import walletRoutes from './wallet.routes';
import adminRoutes from './admin.routes';
import skillDnaRoutes from './skillDna.routes';
import skillStreamRoutes from './skillStream.routes';
import skillLegacyRoutes from './skillLegacy.routes';
import skillSquadRoutes from './skillSquad.routes';
import skillFutureRoutes from './skillFuture.routes';
import surgeRoutes from './surge.routes';
import ecoScoreRoutes from './ecoScore.routes';
import prophecyRoutes from './prophecy.routes';
import passportRoutes from './passport.routes';
import pulseRoutes from './pulse.routes';
import certificationRoutes from './certification.routes';
import challengeRoutes from './challenge.routes';

const router = Router();

/* Core */
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/missions', missionRoutes);
router.use('/messaging', messagingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/wallet', walletRoutes);
router.use('/admin', adminRoutes);

/* New V2 features */
router.use('/skill-dna', skillDnaRoutes);
router.use('/streams', skillStreamRoutes);
router.use('/legacy', skillLegacyRoutes);
router.use('/squads', skillSquadRoutes);
router.use('/futures', skillFutureRoutes);
router.use('/surge', surgeRoutes);
router.use('/eco', ecoScoreRoutes);
router.use('/prophecy', prophecyRoutes);
router.use('/passport', passportRoutes);
router.use('/pulse', pulseRoutes);
router.use('/certifications', certificationRoutes);
router.use('/challenges', challengeRoutes);

/* Health check */
router.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '2.0.0' }));

export default router;

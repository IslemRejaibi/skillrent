import { Router } from 'express';
import { walletController } from '../controllers/wallet.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/balance', authenticate, walletController.getBalance);
router.get('/transactions', authenticate, walletController.getTransactions);
router.get('/earnings/stats', authenticate, walletController.getEarningsStats);
router.post('/payment-intent', authenticate, walletController.createPaymentIntent);
router.post('/tip', authenticate, walletController.processTip);
router.post('/payout', authenticate, walletController.requestPayout);

export default router;

import { Router } from 'express';
import { reviewController } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth.middleware';
import { uploadImage } from '../middleware/upload.middleware';

const router = Router();

router.post('/', authenticate, uploadImage.array('photos', 5), reviewController.createReview);
router.get('/user/:userId', reviewController.getReviewsForUser);
router.post('/:id/reply', authenticate, reviewController.replyToReview);
router.post('/:id/flag', authenticate, reviewController.flagReview);

export default router;

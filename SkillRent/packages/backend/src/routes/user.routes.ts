import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { uploadImage } from '../middleware/upload.middleware';

const router = Router();

router.get('/me', authenticate, userController.getMe);
router.patch('/me', authenticate, userController.updateMe);
router.delete('/me', authenticate, userController.deleteMe);
router.post('/me/avatar', authenticate, uploadImage.single('avatar'), userController.uploadAvatar);
router.get('/me/followers', authenticate, userController.getFollowers);
router.get('/me/following', authenticate, userController.getFollowing);
router.get('/me/stats', authenticate, userController.getStats);
router.get('/me/skill-dna', authenticate, userController.getSkillDna);
router.post('/me/skill-dna/regenerate', authenticate, userController.regenerateSkillDna);
router.post('/:id/follow', authenticate, userController.followUser);
router.delete('/:id/follow', authenticate, userController.unfollowUser);
router.get('/:username', userController.getPublicProfile);

export default router;

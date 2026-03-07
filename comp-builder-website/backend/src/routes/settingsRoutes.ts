import { Router } from 'express';
import { updateProfile, updatePassword, updatePrivacy } from '../controllers/settingsController';
import { requireAuth } from '../middlewares/authMiddleware';

const router = Router();

// All settings routes require auth
router.use(requireAuth);

router.patch('/profile', updateProfile);
router.patch('/password', updatePassword);
router.patch('/privacy', updatePrivacy);

export default router;

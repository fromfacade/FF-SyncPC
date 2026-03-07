import { Router } from 'express';
import { getUserProfile, getUserBuilds } from '../controllers/userController';

const router = Router();

router.get('/:username', getUserProfile);
router.get('/:username/builds', getUserBuilds);

export default router;

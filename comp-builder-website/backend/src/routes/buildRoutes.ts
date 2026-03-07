import { Router } from 'express';
import { createBuild, getMyBuilds, getBuildById, updateBuild, deleteBuild } from '../controllers/buildController';
import { requireAuth } from '../middlewares/authMiddleware';

const router = Router();

router.get('/me', requireAuth, getMyBuilds);
router.post('/', requireAuth, createBuild);
router.get('/:id', getBuildById); // Can be viewed by public, ownership checked in controller
router.patch('/:id', requireAuth, updateBuild);
router.delete('/:id', requireAuth, deleteBuild);

export default router;

import { Router } from 'express';
import { createStudioRequest, getStudioRequests, updateStudioStatus } from '../controllers/studioController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.post('/', authenticateJWT, createStudioRequest);
router.get('/', authenticateJWT, getStudioRequests);
router.put('/:id/status', authenticateJWT, updateStudioStatus);

export default router;

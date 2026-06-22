import { Router } from 'express';
import { getInventory, logAsset, inspectAsset, getAnalytics, updateAsset, initiateProcurement } from '../controllers/machineryController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getInventory);
router.post('/log', authenticateJWT, checkAdmin, logAsset);
router.get('/analytics', authenticateJWT, getAnalytics);
router.get('/:id', authenticateJWT, inspectAsset);
router.put('/:id', authenticateJWT, updateAsset);
router.patch('/:id', authenticateJWT, updateAsset);
router.post('/:id/procure', authenticateJWT, checkAdmin, initiateProcurement);

export default router;

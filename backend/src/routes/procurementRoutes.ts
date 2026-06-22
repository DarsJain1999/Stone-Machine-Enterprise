import { Router } from 'express';
import { logProcurement, getProcurements, getProcurementAnalytics } from '../controllers/procurementController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getProcurements);
router.post('/', authenticateJWT, checkAdmin, logProcurement);
router.get('/analytics', authenticateJWT, checkAdmin, getProcurementAnalytics);

export default router;

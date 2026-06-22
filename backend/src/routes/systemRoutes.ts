import { Router } from 'express';
import { getOptions, updateOptions, getAllSystemOptions } from '../controllers/systemController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getAllSystemOptions);
router.get('/:key', getOptions);
router.post('/:key', authenticateJWT, updateOptions);

export default router;

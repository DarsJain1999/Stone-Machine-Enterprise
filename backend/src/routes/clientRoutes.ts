import { Router } from 'express';
import { createClient, getClients } from '../controllers/clientController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getClients);
router.post('/', authenticateJWT, checkAdmin, createClient);

export default router;

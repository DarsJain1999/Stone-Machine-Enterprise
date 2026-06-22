import { Router } from 'express';
import { getAllUsers, updateUser, deleteUser, createUser } from '../controllers/userController';
import { authenticateJWT, authorizeRoles } from '../middleware/auth';

const router = Router();

// Only ADMIN can access these routes
router.use(authenticateJWT);
router.use(authorizeRoles('ADMIN'));

router.get('/', getAllUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;

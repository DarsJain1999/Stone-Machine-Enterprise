import { Router } from 'express';
import { 
  createRequirement, 
  getRequirements, 
  getRequirementDetail, 
  updateRequirementStatus, 
  addComment,
  getRequirementStats
} from '../controllers/requirementController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getRequirements);
router.get('/stats', authenticateJWT, getRequirementStats);
router.get('/:id', authenticateJWT, getRequirementDetail);
router.post('/', authenticateJWT, createRequirement);
router.post('/:id/comment', authenticateJWT, addComment);
router.patch('/:id/status', authenticateJWT, checkAdmin, updateRequirementStatus);

export default router;

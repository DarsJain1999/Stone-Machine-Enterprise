import { Router } from 'express';
import { 
  createProject, 
  getProjects, 
  getProjectById, 
  updateProjectStatus, 
  addMilestone, 
  updateMilestone 
} from '../controllers/projectController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, getProjects);
router.get('/:id', authenticateJWT, getProjectById);
router.post('/', authenticateJWT, checkAdmin, createProject);
router.put('/:id', authenticateJWT, checkAdmin, updateProjectStatus);
router.patch('/:id/status', authenticateJWT, checkAdmin, updateProjectStatus);

// Milestones
router.post('/:projectId/milestones', authenticateJWT, checkAdmin, addMilestone);
router.patch('/milestones/:id', authenticateJWT, checkAdmin, updateMilestone);

export default router;

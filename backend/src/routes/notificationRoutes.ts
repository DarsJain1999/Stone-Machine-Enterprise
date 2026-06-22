import { Router } from 'express';
import { getNotifications, markAsRead, markAllAsRead, clearAllNotifications } from '../controllers/notificationController';
import { authenticateJWT as authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getNotifications);
router.patch('/:id/read', authenticate, markAsRead);
router.post('/read-all', authenticate, markAllAsRead);
router.delete('/purge', authenticate, clearAllNotifications);

export default router;

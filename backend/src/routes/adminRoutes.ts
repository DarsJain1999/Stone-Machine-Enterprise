import { Router } from 'express';
import { getAdminReport, getDashboardData, getNotifications, globalSearch, exportReport, sendBroadcast, getBroadcastHistory, getMenuPermissions, updateMenuPermission, getEmergencyStatus, toggleEmergencyOverride } from '../controllers/adminController';
import { getActivityFeed } from '../controllers/systemController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

router.get('/report', authenticateJWT, getDashboardData);
router.get('/report/export', authenticateJWT, exportReport);
router.get('/notifications', authenticateJWT, getNotifications);
router.get('/search', authenticateJWT, globalSearch);
router.get('/activity', authenticateJWT, getActivityFeed);
router.post('/broadcast', authenticateJWT, checkAdmin, sendBroadcast);
router.get('/broadcast/history', authenticateJWT, checkAdmin, getBroadcastHistory);
router.get('/menu/permissions', authenticateJWT, checkAdmin, getMenuPermissions);
router.post('/menu/permissions', authenticateJWT, checkAdmin, updateMenuPermission);
router.get('/emergency/status', authenticateJWT, checkAdmin, getEmergencyStatus);
router.post('/emergency/toggle', authenticateJWT, checkAdmin, toggleEmergencyOverride);

export default router;

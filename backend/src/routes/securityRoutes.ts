import { Router } from 'express';
import { setupMFA, verifyAndEnableMFA, disableMFA } from '../controllers/mfaController';
import { getAuditLogs, getUserAuditLogs, getSecurityTelemetry, clearAuditLogs } from '../controllers/auditController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

// MFA Routes
router.post('/mfa/setup', authenticateJWT, setupMFA);
router.post('/mfa/verify', authenticateJWT, verifyAndEnableMFA);
router.post('/mfa/disable', authenticateJWT, disableMFA);

// Audit Routes
router.get('/audit/logs', authenticateJWT, getAuditLogs);
router.get('/audit/me', authenticateJWT, getUserAuditLogs);
router.get('/telemetry', authenticateJWT, getSecurityTelemetry);
router.post('/audit/clear', authenticateJWT, checkAdmin, clearAuditLogs);

export default router;

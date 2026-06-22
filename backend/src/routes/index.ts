import { Router } from 'express';
import authRoutes from './authRoutes';
import invoiceRoutes from './invoiceRoutes';
import machineryRoutes from './machineryRoutes';
import adminRoutes from './adminRoutes';
import projectRoutes from './projectRoutes';
import clientRoutes from './clientRoutes';
import studioRoutes from './studioRoutes';
import procurementRoutes from './procurementRoutes';
import notificationRoutes from './notificationRoutes';

import systemRoutes from './systemRoutes';
import userRoutes from './userRoutes';
import supportRoutes from './supportRoutes';
import securityRoutes from './securityRoutes';
import requirementRoutes from './requirementRoutes';

const router = Router();

router.get('/ping', (req, res) => res.json({ message: 'API router is active' }));

router.use('/auth', authRoutes);
router.use('/security', securityRoutes);
router.use('/notifications', notificationRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/machinery', machineryRoutes);
router.use('/admin', adminRoutes);
router.use('/projects', projectRoutes);
router.use('/clients', clientRoutes);
router.use('/studio', studioRoutes);
router.use('/procurement', procurementRoutes);
router.use('/system', systemRoutes);
router.use('/users', userRoutes);
router.use('/support', supportRoutes);
router.use('/requirements', requirementRoutes);

export default router;

import { Router } from 'express';
import { createInvoice, updateInvoicePayment, getInvoices } from '../controllers/invoiceController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateJWT, checkAdmin, getInvoices);
router.post('/', authenticateJWT, checkAdmin, createInvoice);
router.patch('/:id/payment', authenticateJWT, checkAdmin, updateInvoicePayment);

export default router;

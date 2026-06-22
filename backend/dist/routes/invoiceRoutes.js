"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const invoiceController_1 = require("../controllers/invoiceController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/', auth_1.authenticateJWT, auth_1.checkAdmin, invoiceController_1.createInvoice);
router.patch('/:id/payment', auth_1.authenticateJWT, auth_1.checkAdmin, invoiceController_1.updateInvoicePayment);
exports.default = router;

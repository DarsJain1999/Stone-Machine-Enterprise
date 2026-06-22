"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateInvoicePayment = exports.createInvoice = void 0;
const index_1 = require("../index");
const decimal_js_1 = require("decimal.js");
const createInvoice = async (req, res) => {
    const { invoiceNumber, total_amount, paid_amount, projectId, machineryId, clientId, payment_method, reference_no } = req.body;
    try {
        const total = new decimal_js_1.Decimal(total_amount);
        const paid = new decimal_js_1.Decimal(paid_amount || 0);
        const balance = total.minus(paid);
        let paymentStatus = 'PENDING';
        if (paid.equals(total)) {
            paymentStatus = 'PAID';
        }
        else if (paid.greaterThan(0)) {
            paymentStatus = 'PARTIAL';
        }
        const invoice = await index_1.prisma.invoice.create({
            data: {
                invoiceNumber,
                total_amount: total.toNumber(),
                paid_amount: paid.toNumber(),
                balance_due: balance.toNumber(),
                payment_status: paymentStatus,
                payment_method,
                reference_no,
                projectId,
                machineryId,
                clientId,
            },
        });
        res.status(201).json(invoice);
    }
    catch (error) {
        res.status(400).json({ error: 'Failed to create invoice' });
    }
};
exports.createInvoice = createInvoice;
const updateInvoicePayment = async (req, res) => {
    const id = req.params.id;
    const { additional_payment } = req.body;
    try {
        const invoice = await index_1.prisma.invoice.findUnique({ where: { id } });
        if (!invoice)
            return res.status(404).json({ error: 'Invoice not found' });
        const currentPaid = new decimal_js_1.Decimal(invoice.paid_amount);
        const total = new decimal_js_1.Decimal(invoice.total_amount);
        const newPaid = currentPaid.plus(new decimal_js_1.Decimal(additional_payment));
        const newBalance = total.minus(newPaid);
        let paymentStatus = 'PENDING';
        if (newPaid.equals(total)) {
            paymentStatus = 'PAID';
        }
        else if (newPaid.greaterThan(0)) {
            paymentStatus = 'PARTIAL';
        }
        const updatedInvoice = await index_1.prisma.invoice.update({
            where: { id },
            data: {
                paid_amount: newPaid.toNumber(),
                balance_due: newBalance.toNumber(),
                payment_status: paymentStatus,
            },
        });
        res.json(updatedInvoice);
    }
    catch (error) {
        res.status(400).json({ error: 'Failed to update payment' });
    }
};
exports.updateInvoicePayment = updateInvoicePayment;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInventory = exports.purchaseMachinery = void 0;
const index_1 = require("../index");
const purchaseMachinery = async (req, res) => {
    const machineryId = req.params.id;
    const { quantity, clientId } = req.body;
    try {
        // Start transaction to ensure atomicity
        const result = await index_1.prisma.$transaction(async (tx) => {
            const machine = await tx.machinery.findUnique({
                where: { id: machineryId },
            });
            if (!machine) {
                throw new Error('Machinery not found');
            }
            if (machine.stock_count < quantity) {
                throw new Error('Insufficient stock for this purchase');
            }
            // Decrement stock
            const updatedMachine = await tx.machinery.update({
                where: { id: machineryId },
                data: {
                    stock_count: {
                        decrement: quantity,
                    },
                },
            });
            // Create invoice for the purchase
            // unit_price is Decimal from @prisma/client
            const totalAmount = Number(updatedMachine.unit_price) * quantity;
            const invoiceNumber = `INV-MAC-${Date.now()}`;
            const invoice = await tx.invoice.create({
                data: {
                    invoiceNumber,
                    total_amount: totalAmount,
                    paid_amount: 0,
                    balance_due: totalAmount,
                    payment_status: 'PENDING',
                    machineryId: machineryId,
                    clientId: clientId,
                },
            });
            return { updatedMachine, invoice };
        });
        res.json(result);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.purchaseMachinery = purchaseMachinery;
const getInventory = async (req, res) => {
    try {
        const inventory = await index_1.prisma.machinery.findMany();
        res.json(inventory);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch inventory' });
    }
};
exports.getInventory = getInventory;

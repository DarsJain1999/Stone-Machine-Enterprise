"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getClients = exports.createClient = void 0;
const index_1 = require("../index");
const createClient = async (req, res) => {
    const { businessName, contactName, contactEmail, phone, address, taxId } = req.body;
    try {
        const client = await index_1.prisma.clientProfile.create({
            data: { businessName, contactName, contactEmail, phone, address, taxId },
        });
        res.status(201).json(client);
    }
    catch (error) {
        res.status(400).json({ error: 'Failed to create client profile' });
    }
};
exports.createClient = createClient;
const getClients = async (req, res) => {
    try {
        const clients = await index_1.prisma.clientProfile.findMany({
            include: { projects: true, invoices: true },
        });
        res.json(clients);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch clients' });
    }
};
exports.getClients = getClients;

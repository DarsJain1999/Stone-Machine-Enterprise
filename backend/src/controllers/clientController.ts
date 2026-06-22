import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const createClient = async (req: Request, res: Response) => {
  const { businessName, contactName, contactEmail, phone, address, taxId, category } = req.body;

  try {
    const client = await prisma.clientProfile.create({
      data: { businessName, contactName, contactEmail, phone, address, taxId, category: category || 'RETAIL' } as any,
    });
    res.status(201).json(client);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create client profile' });
  }
};

export const getClients = async (req: Request, res: Response) => {
  try {
    const clients = await prisma.clientProfile.findMany({
      include: { projects: true, invoices: true },
    });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
};

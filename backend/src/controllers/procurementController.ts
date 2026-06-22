import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const logProcurement = async (req: Request, res: Response) => {
  const { materialName, quantity, unit, unitPrice, supplier, projectId, status } = req.body;

  try {
    const procurement = await (prisma as any).procurement.create({
      data: {
        materialName,
        quantity: Number(quantity),
        unit: unit || 'SQFT',
        unitPrice: Number(unitPrice),
        totalPrice: Number(quantity) * Number(unitPrice),
        supplier,
        projectId,
        status: status || 'RECEIVED',
      },
    });

    // Also log as an expense for global financial tracking
    await prisma.expense.create({
      data: {
        category: 'RAW_MATERIAL',
        amount: Number(quantity) * Number(unitPrice),
        description: `Procurement: ${materialName} from ${supplier}`,
      }
    });

    res.status(201).json(procurement);
  } catch (error) {
    res.status(400).json({ error: 'Failed to log procurement' });
  }
};

export const getProcurements = async (req: Request, res: Response) => {
  const { search, status, supplier, projectId } = req.query;
  
  try {
    const where: any = {};
    
    if (status) where.status = status;
    if (supplier) where.supplier = supplier;
    if (projectId) where.projectId = projectId;
    if (search) {
      where.OR = [
        { materialName: { contains: search as string } },
        { supplier: { contains: search as string } }
      ];
    }

    const procurements = await (prisma as any).procurement.findMany({
      where,
      include: { project: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(procurements);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch procurement ledger' });
  }
};

export const getProcurementAnalytics = async (req: Request, res: Response) => {
  try {
    const procurements: any[] = await (prisma as any).procurement.findMany();
    const totalSpend = procurements.reduce((sum: number, p: any) => sum + Number(p.totalPrice), 0);
    const materialBreakdown = procurements.reduce((acc: any, p: any) => {
      acc[p.materialName] = (acc[p.materialName] || 0) + Number(p.totalPrice);
      return acc;
    }, {});

    res.json({
      totalSpend,
      materialBreakdown,
      itemCount: procurements.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch procurement analytics' });
  }
};

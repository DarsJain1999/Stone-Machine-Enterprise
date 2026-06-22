import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { Decimal } from 'decimal.js';

export const createInvoice = async (req: Request, res: Response) => {
  const { invoiceNumber, total_amount, paid_amount, projectId, machineryId, clientId, payment_method, reference_no } = req.body;

  try {
    const total = new Decimal(total_amount);
    const paid = new Decimal(paid_amount || 0);
    const balance = total.minus(paid);

    let paymentStatus: 'PAID' | 'PARTIAL' | 'PENDING' = 'PENDING';
    if (paid.equals(total)) {
      paymentStatus = 'PAID';
    } else if (paid.greaterThan(0)) {
      paymentStatus = 'PARTIAL';
    }

    const invoice = await prisma.invoice.create({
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
  } catch (error) {
    res.status(400).json({ error: 'Failed to create invoice' });
  }
};

export const updateInvoicePayment = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { additional_payment } = req.body;

  try {
    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    const currentPaid = new Decimal(invoice.paid_amount);
    const total = new Decimal(invoice.total_amount);
    const newPaid = currentPaid.plus(new Decimal(additional_payment));
    const newBalance = total.minus(newPaid);

    let paymentStatus: 'PAID' | 'PARTIAL' | 'PENDING' = 'PENDING';
    if (newPaid.equals(total)) {
      paymentStatus = 'PAID';
    } else if (newPaid.greaterThan(0)) {
      paymentStatus = 'PARTIAL';
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: {
        paid_amount: newPaid.toNumber(),
        balance_due: newBalance.toNumber(),
        payment_status: paymentStatus,
      },
    });

    res.json(updatedInvoice);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update payment' });
  }
};

export const getInvoices = async (req: Request, res: Response) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        project: true,
        client: true,
        machinery: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
};

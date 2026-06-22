import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const getActivityFeed = async (req: Request, res: Response) => {
  try {
    const [projects, procurements, tickets] = await Promise.all([
      prisma.decorProject.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { client: true }
      }),
      prisma.procurement.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.supportTicket.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: true }
      })
    ]);

    const feed = [
      ...projects.map((p: any) => ({
        type: 'PROJECT',
        title: 'New Project Init',
        sub: p.title,
        time: p.createdAt,
        meta: `Client: ${p.client.name}`,
        icon: 'Zap'
      })),
      ...procurements.map((p: any) => ({
        type: 'PROCUREMENT',
        title: 'Material Order',
        sub: p.materialName,
        time: p.createdAt,
        meta: `Status: ${p.status}`,
        icon: 'Globe'
      })),
      ...tickets.map((t: any) => ({
        type: 'SUPPORT',
        title: 'Support Request',
        sub: t.subject,
        time: t.createdAt,
        meta: `User: ${t.user.name}`,
        icon: 'ShieldAlert'
      }))
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10);

    res.json(feed);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch activity feed' });
  }
};

export const getOptions = async (req: Request, res: Response) => {
  const { key } = req.params;
  try {
    const option = await prisma.systemOption.findUnique({ where: { key } });
    if (!option) return res.json(null);
    res.json(JSON.parse(option.value));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch options' });
  }
};

export const updateOptions = async (req: Request, res: Response) => {
  const { key } = req.params;
  const value = req.body;
  try {
    const option = await prisma.systemOption.upsert({
      where: { key },
      update: { value: JSON.stringify(value) },
      create: { key, value: JSON.stringify(value) }
    });
    res.json(JSON.parse(option.value));
  } catch (error) {
    res.status(500).json({ error: 'Failed to update options' });
  }
};

export const getAllSystemOptions = async (req: Request, res: Response) => {
  try {
    const options = await prisma.systemOption.findMany();
    const formatted = options.reduce((acc: any, opt: any) => {
      acc[opt.key] = JSON.parse(opt.value);
      return acc;
    }, {});
    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch all options' });
  }
};

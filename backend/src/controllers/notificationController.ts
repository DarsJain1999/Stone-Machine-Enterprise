import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const getNotifications = async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });

  try {
    const notifications = await (prisma as any).notification.findMany({
      where: { userId: String(user.id) },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });

  try {
    const updated = await (prisma as any).notification.updateMany({
      where: { 
        id: String(id),
        userId: String(user.id)
      },
      data: { read: true }
    });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update notification status' });
  }
};

export const markAllAsRead = async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });

  try {
    await (prisma as any).notification.updateMany({
      where: { userId: String(user.id) },
      data: { read: true }
    });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(400).json({ error: 'Failed to update notifications' });
  }
};

export const clearAllNotifications = async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });

  try {
    await (prisma as any).notification.deleteMany({
      where: { userId: String(user.id) }
    });
    res.json({ message: 'Notification ledger cleared successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to purge notifications' });
  }
};

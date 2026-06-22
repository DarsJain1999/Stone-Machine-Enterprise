import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const getAuditLogs = async (req: Request, res: Response) => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            role: true
          }
        }
      },
      take: 100 // Fetch recent 100 logs
    });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch security audit logs' });
  }
};

export const getUserAuditLogs = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  try {
    const logs = await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch personal audit logs' });
  }
};

export const getSecurityTelemetry = async (req: Request, res: Response) => {
  try {
    const [totalUsers, mfaEnabledUsers, recentFailures, criticalEvents] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { mfaEnabled: true } }),
      prisma.auditLog.count({ 
        where: { 
          action: { contains: 'FAILURE' },
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24h
        } 
      }),
      prisma.auditLog.findMany({
        where: { action: { in: ['MFA_DISABLED', 'LOGIN_FAILURE', 'PASSWORD_CHANGE'] } },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { user: { select: { name: true } } }
      })
    ]);

    const mfaAdoption = totalUsers > 0 ? (mfaEnabledUsers / totalUsers) * 100 : 0;
    
    res.json({
      mfaAdoption: Math.round(mfaAdoption),
      mfaEnabledUsers,
      totalUsers,
      recentFailures,
      criticalEvents,
      securityScore: Math.max(0, 100 - (recentFailures * 5)) // Simple score logic
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch security telemetry' });
  }
};

export const clearAuditLogs = async (req: Request, res: Response) => {
  try {
    await prisma.auditLog.deleteMany({});
    res.json({ message: 'Security audit logs cleared successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear security audit logs' });
  }
};

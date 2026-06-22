import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const createStudioRequest = async (req: Request, res: Response) => {
  const { material, thickness, finish, siteVisuals } = req.body;
  
  // Robust user extraction
  const user = (req as any).user;
  if (!user || !user.id) {
    return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED', details: 'User context missing' });
  }

  const userId = String(user.id);

  console.log(`[STUDIO_COMMIT] Initiating for user: ${userId}`);
  console.log(`[STUDIO_DATA] Material: ${material}, Thickness: ${thickness}`);

  try {
    await prisma.$connect();
    const studioRequest = await (prisma as any).studioRequest.create({
      data: {
        material: String(material || 'Nero Assoluto'),
        thickness: String(thickness || '20mm'),
        finish: String(finish || 'Honed'),
        siteVisuals: siteVisuals ? String(siteVisuals) : null,
        userId: userId,
      },
    });

    // Create Notification for the user
    await (prisma as any).notification.create({
      data: {
        title: 'Requirement Studio Update',
        message: `Your project configuration for ${material} has been successfully logged.`,
        type: 'STUDIO_UPDATE',
        userId: userId,
      }
    });

    // Create Notification for Admins
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN' }
    });

    for (const admin of admins) {
      if (admin.id !== userId) { // Don't notify the same person twice if they are admin
        await (prisma as any).notification.create({
          data: {
            title: 'New Studio Submission',
            message: `${user.name} has submitted a new architectural requirement for ${material}.`,
            type: 'STUDIO_NEW',
            userId: admin.id,
          }
        });
      }
    }

    console.log(`[STUDIO_SUCCESS] Request stored and notifications dispatched.`);
    res.status(201).json(studioRequest);
  } catch (error: any) {
    console.error('[STUDIO_DB_ERROR]', error);
    
    if (error.code === 'P1017') {
      return res.status(503).json({ 
        error: 'DATABASE_CONNECTION_LOST', 
        details: 'The database server closed the connection. This may be due to a large payload or server timeout.',
        code: 'P1017'
      });
    }

    res.status(400).json({ 
      error: 'Failed to save studio configuration', 
      details: error.message,
      code: error.code 
    });
  }
};

export const getStudioRequests = async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });

  const userId = String(user.id);
  const role = user.role;

  try {
    const where = role === 'ADMIN' ? {} : { userId };
    const requests = await (prisma as any).studioRequest.findMany({
      where,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch studio ledger' });
  }
};

export const updateStudioStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const updated = await (prisma as any).studioRequest.update({
      where: { id: String(id) },
      data: { status },
    });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update studio status' });
  }
};

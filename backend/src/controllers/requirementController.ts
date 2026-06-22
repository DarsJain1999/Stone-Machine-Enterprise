import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const createRequirement = async (req: Request, res: Response) => {
  const { title, description, priority, deadline, attachments } = req.body;
  const userId = (req as any).user.id;

  try {
    const requirement = await prisma.projectRequirement.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        deadline: deadline ? new Date(deadline) : null,
        userId,
        activities: {
          create: {
            action: 'SUBMITTED',
            details: 'Initial requirement submitted by customer',
            userId
          }
        },
        attachments: attachments ? {
          create: attachments.map((a: any) => ({
            fileName: a.name,
            fileData: a.data,
            fileType: a.type
          }))
        } : undefined
      },
      include: {
        activities: true,
        attachments: true
      }
    });

    res.status(201).json(requirement);
  } catch (error) {
    console.error('[CREATE_REQUIREMENT]', error);
    res.status(500).json({ error: 'Failed to submit requirement' });
  }
};

export const getRequirements = async (req: Request, res: Response) => {
  const user = (req as any).user;
  const where: any = {};

  // Customers only see their own, others see all
  if (user.role === 'CUSTOMER') {
    where.userId = user.id;
  }

  try {
    const requirements = await prisma.projectRequirement.findMany({
      where,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { comments: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requirements);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch requirements' });
  }
};

export const getRequirementDetail = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = (req as any).user;

  try {
    const requirement = await prisma.projectRequirement.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        activities: { orderBy: { createdAt: 'desc' } },
        comments: { orderBy: { createdAt: 'asc' } },
        attachments: true
      }
    });

    if (!requirement) return res.status(404).json({ error: 'Requirement not found' });
    
    // Security check
    if (user.role === 'CUSTOMER' && requirement.userId !== user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(requirement);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch requirement details' });
  }
};

export const updateRequirementStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, details } = req.body;
  const userId = (req as any).user.id;

  try {
    const requirement = await prisma.projectRequirement.update({
      where: { id },
      data: {
        status,
        activities: {
          create: {
            action: 'STATUS_CHANGE',
            details: details || `Status changed to ${status}`,
            userId
          }
        }
      }
    });

    res.json(requirement);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
};

export const addComment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;
  const userId = (req as any).user.id;

  try {
    const comment = await prisma.requirementComment.create({
      data: {
        requirementId: id,
        userId,
        content
      }
    });

    // Add to activity timeline too
    await prisma.requirementActivity.create({
      data: {
        requirementId: id,
        action: 'COMMENT_ADDED',
        details: 'New comment posted',
        userId
      }
    });

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to post comment' });
  }
};

export const getRequirementStats = async (req: Request, res: Response) => {
  const user = (req as any).user;
  const where: any = {};
  if (user.role === 'CUSTOMER') where.userId = user.id;

  try {
    const reqs = await prisma.projectRequirement.findMany({ where });
    
    const stats = {
      total: reqs.length,
      pending: reqs.filter((r: any) => r.status === 'SUBMITTED' || r.status === 'REVIEW').length,
      active: reqs.filter((r: any) => r.status === 'IN_PROGRESS').length,
      completed: reqs.filter((r: any) => r.status === 'COMPLETED').length
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

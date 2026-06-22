import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const createProject = async (req: Request, res: Response) => {
  const { title, description, budget, clientId, status, startDate, dueDate } = req.body;

  try {
    const project = await prisma.decorProject.create({
      data: {
        title,
        description,
        budget: Number(budget),
        clientId: String(clientId),
        status: status || 'ENQUIRY',
        startDate: startDate ? new Date(startDate) : new Date(),
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ error: 'Failed to create project' });
  }
};

export const getProjects = async (req: Request, res: Response) => {
  try {
    const projects = await prisma.decorProject.findMany({
      include: { client: true },
    });

    const now = new Date();
    const formattedProjects = projects.map((proj: any) => {
      let slaStatus = 'NOMINAL';
      let slaDeadline = proj.dueDate ? new Date(proj.dueDate).toLocaleDateString() : 'N/A';
      
      if (proj.status !== 'COMPLETED' && proj.dueDate) {
        const dueDate = new Date(proj.dueDate);
        if (now > dueDate) {
          slaStatus = 'BREACH';
        } else {
          const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDays <= 7) {
            slaStatus = 'AT RISK';
          }
        }
      } else if (proj.status === 'COMPLETED') {
        slaStatus = 'FULFILLED';
      }

      return { 
        ...proj, 
        slaStatus,
        slaDeadline,
        daysRemaining: proj.dueDate ? Math.ceil((new Date(proj.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null
      };
    });

    res.json(formattedProjects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
};

export const getProjectById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const project = await (prisma.decorProject as any).findUnique({
      where: { id: String(id) },
      include: { 
        client: true,
        milestones: {
          orderBy: { createdAt: 'asc' }
        },
        invoices: {
          orderBy: { createdAt: 'desc' }
        },
        procurements: {
          orderBy: { createdAt: 'desc' }
        }
      },
    });

    if (!project) return res.status(404).json({ error: 'Project not found' });

    const now = new Date();
    let slaStatus = 'NOMINAL';
    if (project.status !== 'COMPLETED' && project.dueDate) {
      if (now > new Date(project.dueDate)) slaStatus = 'BREACH';
    }

    res.json({ ...project, slaStatus });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch project details' });
  }
};

export const updateProjectStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, dueDate, syncState, secureCommsEnabled } = req.body;

  try {
    const data: any = {};
    if (status) data.status = status;
    if (dueDate) data.dueDate = new Date(dueDate);
    if (syncState) data.syncState = syncState;
    if (secureCommsEnabled !== undefined) data.secureCommsEnabled = Boolean(secureCommsEnabled);

    const project = await prisma.decorProject.update({
      where: { id: String(id) },
      data,
    });
    res.json(project);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update project' });
  }
};

export const addMilestone = async (req: Request, res: Response) => {
  const { projectId } = req.params;
  const { title, dueDate } = req.body;

  try {
    const milestone = await (prisma as any).projectMilestone.create({
      data: {
        title,
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId: String(projectId),
      },
    });
    res.status(201).json(milestone);
  } catch (error) {
    res.status(400).json({ error: 'Failed to add milestone' });
  }
};

export const updateMilestone = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const milestone = await (prisma as any).projectMilestone.update({
      where: { id: String(id) },
      data: { status },
    });
    res.json(milestone);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update milestone' });
  }
};

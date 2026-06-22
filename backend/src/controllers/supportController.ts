import { Request, Response } from 'express';
import { prisma } from '../prisma';

// ─── SUPPORT TICKETS ───────────────────────────────────────────────────────

export const createTicket = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { subject, message, priority = 'MEDIUM', category = 'GENERAL' } = req.body;
  if (!subject || !message) return res.status(400).json({ error: 'Subject and message are required' });

  try {
    const count = await (prisma as any).supportTicket.count();
    const ticketNumber = `SM-TKT-${String(count + 1).padStart(5, '0')}`;

    const ticket = await (prisma as any).supportTicket.create({
      data: { subject, message, priority, category, ticketNumber, userId },
      include: { user: { select: { name: true, email: true, role: true } } }
    });

    res.status(201).json({ message: 'Support request submitted successfully', ticket });
  } catch (error: any) {
    console.error('[CREATE_TICKET]', error);
    res.status(500).json({ error: 'Failed to submit support request' });
  }
};

export const getMyTickets = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const tickets = await (prisma as any).supportTicket.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } } }
    });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
};

export const getAllTickets = async (req: Request, res: Response) => {
  const { status, priority, category, search } = req.query;
  try {
    const where: any = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { subject: { contains: search as string } },
        { ticketNumber: { contains: search as string } }
      ];
    }

    const tickets = await (prisma as any).supportTicket.findMany({
      where,
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      include: { user: { select: { name: true, email: true, role: true } } }
    });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch all tickets' });
  }
};

export const updateTicket = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, response } = req.body;
  try {
    const data: any = { status };
    if (response) {
      data.response = response;
      data.respondedAt = new Date();
    }
    const ticket = await (prisma as any).supportTicket.update({
      where: { id },
      data,
      include: { user: { select: { name: true, email: true } } }
    });
    res.json(ticket);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update ticket' });
  }
};

// ─── KNOWLEDGE ARTICLES ───────────────────────────────────────────────────

export const getArticles = async (req: Request, res: Response) => {
  const { category, search } = req.query;
  try {
    const where: any = { published: true };
    if (category && category !== 'ALL') where.category = category;
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { summary: { contains: search as string } },
        { tags: { contains: search as string } }
      ];
    }

    const articles = await (prisma as any).knowledgeArticle.findMany({
      where,
      orderBy: [{ views: 'desc' }, { createdAt: 'desc' }],
      select: { id: true, title: true, slug: true, summary: true, category: true, tags: true, views: true, createdAt: true }
    });
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
};

export const getArticleBySlug = async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const article = await (prisma as any).knowledgeArticle.findUnique({ where: { slug } });
    if (!article) return res.status(404).json({ error: 'Article not found' });

    // Increment view count
    await (prisma as any).knowledgeArticle.update({
      where: { slug },
      data: { views: { increment: 1 } }
    });

    res.json(article);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch article' });
  }
};

export const createArticle = async (req: Request, res: Response) => {
  const { title, content, summary, category, tags } = req.body;
  try {
    const slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const article = await (prisma as any).knowledgeArticle.create({
      data: { title, slug, content, summary, category: category || 'GENERAL', tags }
    });
    res.status(201).json(article);
  } catch (error: any) {
    if (error.code === 'P2002') return res.status(400).json({ error: 'An article with this title already exists' });
    res.status(500).json({ error: 'Failed to create article' });
  }
};

export const seedKnowledgeBase = async (req: Request, res: Response) => {
  const articles = [
    {
      title: 'Getting Started with the Enterprise Portal',
      slug: 'getting-started-enterprise-portal',
      summary: 'A complete guide to navigating the Stone & Machine Enterprise Portal, understanding modules, and accessing your dashboard.',
      content: `# Getting Started\n\nThe Stone & Machine Enterprise Portal provides a unified interface to manage your projects, inventory, finance, and team operations.\n\n## Dashboard\nYour dashboard shows live KPIs including active projects, inventory health, revenue metrics, and recent activity.\n\n## Navigation\nUse the sidebar to navigate between modules. Access is role-based — Admins see all sections, Managers see Projects and Leads, Operations staff see Inventory and Procurement.\n\n## Profile Settings\nClick your name at the bottom of the sidebar to access profile settings, change your password, and update your contact information.`,
      category: 'GENERAL',
      tags: 'onboarding,portal,navigation,dashboard',
      views: 0
    },
    {
      title: 'How to Log and Manage Inventory Assets',
      slug: 'inventory-asset-management',
      summary: 'Step-by-step instructions for adding new machinery, updating stock levels, and managing inventory thresholds.',
      content: `# Inventory Management\n\n## Adding a New Asset\n1. Navigate to **Inventory** in the sidebar.\n2. Click **Add New Asset** in the top-right.\n3. Fill in the asset name, model, category, initial stock, and minimum stock threshold.\n4. Optionally upload a photo for visual identification.\n5. Click **Save to Inventory**.\n\n## Updating Stock\nUse the + and - buttons on each inventory card to adjust stock counts in real time.\n\n## Low Stock Alerts\nWhen an item's stock falls below its minimum threshold, it is flagged as **RE-STOCK** and highlighted in the Critical Threshold metric.`,
      category: 'OPERATIONS',
      tags: 'inventory,stock,assets,machinery,management',
      views: 0
    },
    {
      title: 'Project Lifecycle & Milestone Tracking',
      slug: 'project-lifecycle-milestones',
      summary: 'Understand project statuses, how to create milestones, track SLA compliance, and manage procurement per project.',
      content: `# Project Lifecycle\n\n## Project Statuses\n- **ENQUIRY** — Initial client inquiry received.\n- **PROCESSING** — Project in active planning or production.\n- **INSTALLING** — On-site installation in progress.\n- **COMPLETED** — Project delivered and closed.\n\n## Milestones\nMilestones allow you to break down a project into trackable deliverables. Add milestones from the Project Detail view and mark them complete as work progresses.\n\n## SLA Compliance\nThe system automatically tracks your project due dates and flags:\n- **AT RISK** — Less than 7 days to deadline.\n- **BREACH** — Past the due date.\n- **FULFILLED** — Completed on time.`,
      category: 'OPERATIONS',
      tags: 'projects,milestones,sla,status,timeline',
      views: 0
    },
    {
      title: 'Understanding Your Finance Dashboard',
      slug: 'finance-dashboard-guide',
      summary: 'A guide to reading revenue charts, managing invoices, recording expenses, and interpreting financial health metrics.',
      content: `# Finance Dashboard\n\n## Revenue vs Expenses\nThe finance module shows a 12-month chart of income and operational costs. Hover over data points to see month-specific figures.\n\n## Invoices\nCreate invoices linked to projects or standalone. Track payment status (PAID, PARTIAL, PENDING) and send payment reminders.\n\n## Expenses\nLog operational expenses by category: Salary, Utilities, Rent, Raw Material, Maintenance, or Other.\n\n## Net Profit\nNet profit is calculated as total revenue minus total expenses. The executive dashboard shows this as a key KPI.`,
      category: 'BILLING',
      tags: 'finance,invoices,expenses,revenue,profit',
      views: 0
    },
    {
      title: 'Procurement & Supply Chain Management',
      slug: 'procurement-supply-chain',
      summary: 'How to raise procurement orders, link materials to projects, track shipments, and manage supplier information.',
      content: `# Procurement\n\n## Raising an Order\n1. Navigate to **Procurement**.\n2. Click **New Order**.\n3. Select material, quantity, unit, unit price, and supplier.\n4. Optionally link to a project for budget tracking.\n\n## Order Statuses\n- **RECEIVED** — Order received at warehouse.\n- **TRANSIT** — Shipment in transit.\n- **DELIVERED** — Delivered to project site.\n- **CANCELLED** — Order cancelled.\n\n## Project Linkage\nLinking procurement orders to projects lets the Project Detail page show live supply chain progress.`,
      category: 'OPERATIONS',
      tags: 'procurement,supply chain,orders,materials,shipping',
      views: 0
    },
    {
      title: 'User Roles & Access Permissions',
      slug: 'user-roles-permissions',
      summary: 'Overview of the five user roles in the portal — Admin, Manager, Finance, Operations, and Customer — and what each can access.',
      content: `# User Roles\n\n| Role | Access Level |\n|------|--------------|\n| **ADMIN** | Full access to all modules including User Management and System Settings |\n| **MANAGER** | Projects, Leads, Inventory, Procurement, Operations |\n| **FINANCE** | Finance dashboard, Expense Analytics, Invoices |\n| **OPERATIONS** | Inventory, Procurement, Operations, Studio |\n| **CUSTOMER** | Dashboard and Gallery only |\n\n## Adding Team Members\nAdmins can add new users via **Users** in the sidebar. Click **Add Member**, fill in the details, and select the appropriate role.\n\n## Deactivating Accounts\nTo temporarily restrict access without deleting an account, use the toggle in the Users screen to deactivate the account.`,
      category: 'GENERAL',
      tags: 'roles,permissions,access,users,admin',
      views: 0
    },
    {
      title: 'Material Safety & Handling Protocols',
      slug: 'material-safety-handling',
      summary: 'Safety guidelines for handling stone, marble, and machinery on-site to ensure compliance with industrial standards.',
      content: `# Safety Protocols\n\n## Stone & Marble Handling\n- Always use appropriate lifting equipment for slabs over 30kg.\n- Wear cut-resistant gloves when handling rough-cut stone edges.\n- Secure all slabs vertically in A-frame racks to prevent tipping.\n\n## Cutting Machinery\n- Inspect diamond blades before each shift.\n- Ensure water cooling systems are operational before starting cuts.\n- Never leave machinery running unattended.\n\n## Emergency Procedures\nIn case of injury or machinery failure, use the **Emergency Override** button on the Support page to immediately alert the on-call response team.`,
      category: 'SAFETY',
      tags: 'safety,handling,protocols,stone,machinery',
      views: 0
    },
    {
      title: 'Billing & Payment Terms',
      slug: 'billing-payment-terms',
      summary: 'Standard billing cycles, accepted payment methods, invoice dispute resolution, and tax document retrieval.',
      content: `# Billing & Payments\n\n## Payment Methods\n- Bank Transfer (NEFT/RTGS/IMPS)\n- Cheque (payable to Stone & Machine Enterprises Pvt Ltd)\n- Cash (for amounts under ₹50,000)\n\n## Invoice Disputes\nIf you believe an invoice contains an error, open a support ticket with category **BILLING** and attach the invoice number.\nOur finance team resolves disputes within 3 business days.\n\n## Tax Documents\nGST invoices are generated automatically for all transactions. Download them from the Finance > Invoices section by clicking on any invoice record.`,
      category: 'BILLING',
      tags: 'billing,payment,invoice,tax,gst',
      views: 0
    }
  ];

  try {
    let created = 0;
    for (const article of articles) {
      const exists = await (prisma as any).knowledgeArticle.findUnique({ where: { slug: article.slug } });
      if (!exists) {
        await (prisma as any).knowledgeArticle.create({ data: { ...article, published: true } });
        created++;
      }
    }
    res.json({ message: `Knowledge base seeded successfully. ${created} new articles added.`, total: articles.length });
  } catch (error: any) {
    console.error('[SEED_KB]', error);
    res.status(500).json({ error: 'Failed to seed knowledge base' });
  }
};

// ─── CHAT MESSAGES ─────────────────────────────────────────────────────────

export const getChatMessages = async (req: Request, res: Response) => {
  const userId = req.params.userId || (req as any).user?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const messages = await prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' }
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

export const getChatUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      where: {
        chatMessages: {
          some: {}
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        chatMessages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { content: true, createdAt: true }
        }
      }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chat users' });
  }
};

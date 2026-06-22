import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { logSecurityEvent } from '../utils/audit';

export const getDashboardData = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });

    const role = user.role;
    const now = new Date();
    const currentYear = now.getFullYear();

    switch (role) {
      case 'ADMIN':
        // Full Executive Suite
        const [admInvoices, admExpenses, admAssets, admProjects] = await Promise.all([
          prisma.invoice.findMany({ select: { total_amount: true, createdAt: true } }),
          prisma.expense.findMany({ select: { amount: true, createdAt: true } }),
          prisma.machinery.findMany({ select: { unit_price: true, stock_count: true } }),
          prisma.decorProject.findMany({ include: { milestones: true } })
        ]);
        
        const totalRevenue = admInvoices.reduce((s: number, i: any) => s + Number(i.total_amount), 0);
        const totalExpenses = admExpenses.reduce((s: number, e: any) => s + Number(e.amount), 0);

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const revenueChart = new Array(12).fill(0);
        const expenseChart = new Array(12).fill(0);

        admInvoices.forEach((inv: any) => {
          const d = new Date(inv.createdAt);
          if (d.getFullYear() === currentYear) revenueChart[d.getMonth()] += Number(inv.total_amount);
        });

        admExpenses.forEach((exp: any) => {
          const d = new Date(exp.createdAt);
          if (d.getFullYear() === currentYear) expenseChart[d.getMonth()] += Number(exp.amount);
        });

        return res.json({
          role: 'ADMIN',
          metrics: [
            { label: 'Annual Revenue', value: `₹${totalRevenue.toLocaleString()}`, trend: '+12%', type: 'CURRENCY' },
            { label: 'Operational Costs', value: `₹${totalExpenses.toLocaleString()}`, trend: '-5%', type: 'EXPENSE' },
            { label: 'Active Projects', value: admProjects.length, trend: 'Stable', type: 'NEUTRAL' },
            { label: 'Asset Valuation', value: `₹${admAssets.reduce((s: number, a: any) => s + (Number(a.unit_price) * a.stock_count), 0).toLocaleString()}`, type: 'CURRENCY' }
          ],
          projects: admProjects.slice(0, 5),
          chartData: {
            labels: months,
            revenue: revenueChart,
            expenses: expenseChart
          }
        });

      case 'MANAGER':
        // Project & Lead Focus
        const [manProjects, manLeads] = await Promise.all([
          prisma.decorProject.findMany({ where: { status: { not: 'COMPLETED' } }, include: { milestones: true, client: true } }),
          prisma.clientProfile.findMany({ take: 5, orderBy: { createdAt: 'desc' } })
        ]);

        const breachedCount = manProjects.filter((p: any) => p.dueDate && now > new Date(p.dueDate)).length;

        return res.json({
          role: 'MANAGER',
          metrics: [
            { label: 'In-Flight Projects', value: manProjects.length, type: 'NEUTRAL' },
            { label: 'SLA Breaches', value: breachedCount, type: 'ERROR' },
            { label: 'Pending Milestones', value: manProjects.reduce((s: number, p: any) => s + p.milestones.length, 0), type: 'WARNING' },
            { label: 'New Leads (Month)', value: manLeads.length, type: 'SUCCESS' }
          ],
          leads: manLeads,
          priorityProjects: manProjects.slice(0, 5)
        });

      case 'FINANCE':
        // Ledger & Cashflow Focus
        const [finInvoices, finExpenses] = await Promise.all([
          prisma.invoice.findMany({ take: 20, orderBy: { createdAt: 'desc' }, include: { client: true } }),
          prisma.expense.findMany({ take: 20, orderBy: { createdAt: 'desc' } })
        ]);

        const pendingInvoices = finInvoices.filter((i: any) => i.payment_status === 'PENDING');

        return res.json({
          role: 'FINANCE',
          metrics: [
            { label: 'Outstanding Receivables', value: `₹${pendingInvoices.reduce((s: number, i: any) => s + Number(i.total_amount), 0).toLocaleString()}`, type: 'WARNING' },
            { label: 'Settled Invoices', value: finInvoices.length - pendingInvoices.length, type: 'SUCCESS' },
            { label: 'Monthly Burn Rate', value: `₹${finExpenses.reduce((s: number, e: any) => s + Number(e.amount), 0).toLocaleString()}`, type: 'EXPENSE' },
            { label: 'Tax Liability (Est)', value: '₹45,000', type: 'NEUTRAL' }
          ],
          recentTransactions: finInvoices.slice(0, 10),
          expenses: finExpenses.slice(0, 10)
        });

      case 'OPERATIONS':
        // Stock & Logistics Focus
        const [opAssets, opProcurements] = await Promise.all([
          prisma.machinery.findMany({ orderBy: { stock_count: 'asc' } }),
          (prisma as any).procurement.findMany({ take: 10, orderBy: { createdAt: 'desc' } })
        ]);

        const lowStock = opAssets.filter((a: any) => a.stock_count <= a.min_stock).length;

        return res.json({
          role: 'OPERATIONS',
          metrics: [
            { label: 'Critical Low Stock', value: lowStock, type: 'ERROR' },
            { label: 'Pending Requisitions', value: opProcurements.length, type: 'WARNING' },
            { label: 'Inventory SKU Count', value: opAssets.length, type: 'NEUTRAL' },
            { label: 'Delivery Efficiency', value: '94%', type: 'SUCCESS' }
          ],
          inventoryAlerts: opAssets.slice(0, 5),
          procurements: opProcurements.slice(0, 5)
        });

      case 'CUSTOMER':
        // Client-Specific View
        const custProjects = await prisma.decorProject.findMany({
          where: { clientId: user.id },
          include: { milestones: true }
        });

        return res.json({
          role: 'CUSTOMER',
          metrics: [
            { label: 'Your Projects', value: custProjects.length, type: 'NEUTRAL' },
            { label: 'Completion Rate', value: '75%', type: 'SUCCESS' },
            { label: 'Pending Approvals', value: 2, type: 'WARNING' },
            { label: 'Active Milestones', value: custProjects.reduce((s: number, p: any) => s + p.milestones.filter((m: any) => m.status !== 'COMPLETED').length, 0), type: 'NEUTRAL' }
          ],
          myProjects: custProjects
        });

      default:
        return res.json({ role: 'GUEST', msg: 'No dashboard metrics available' });
    }
  } catch (error) {
    console.error('[GET_DASHBOARD_DATA]', error);
    res.status(500).json({ error: 'Failed to aggregate dashboard telemetry' });
  }
};

export const getAdminReport = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
    }

    const isAdmin = user.role === 'ADMIN' || user.role === 'FINANCE' || user.role === 'MANAGER';

    if (!isAdmin) {
      const activeProjects = await prisma.decorProject.count({ 
        where: { status: { not: 'COMPLETED' } } 
      }).catch(() => 0);
      
      const inventoryItems = await prisma.machinery.count().catch(() => 0);
      
      return res.json({
        restricted: true,
        summary: {
          activeProjects,
          inventoryItems,
          activeModules: 4
        },
        msg: 'FULL_TELEMETRY_RESTRICTED'
      });
    }

    const [invoices, expenses, assets, projects, recentInvoices] = await Promise.all([
      prisma.invoice.findMany({ select: { total_amount: true, createdAt: true } }).catch(() => []),
      prisma.expense.findMany({ select: { amount: true, createdAt: true } }).catch(() => []),
      prisma.machinery.findMany({ select: { unit_price: true, stock_count: true } }).catch(() => []),
      (prisma.decorProject as any).findMany({ 
        where: { status: { not: 'COMPLETED' } },
        include: { milestones: true, client: true }
      }).catch(() => []),
      prisma.invoice.findMany({ 
        take: 10, 
        orderBy: { createdAt: 'desc' },
        include: { client: { select: { businessName: true } } }
      }).catch(() => [])
    ]);

    const currentYear = new Date().getFullYear();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueData = new Array(12).fill(0);
    const expenseData = new Array(12).fill(0);

    let totalRevenue = 0;
    let totalExpenses = 0;

    invoices.forEach((inv: any) => {
      const date = new Date(inv.createdAt);
      const amount = Number(inv.total_amount);
      totalRevenue += amount;
      if (date.getFullYear() === currentYear) {
        revenueData[date.getMonth()] += amount;
      }
    });

    expenses.forEach((exp: any) => {
      const date = new Date(exp.createdAt);
      const amount = Number(exp.amount);
      totalExpenses += amount;
      if (date.getFullYear() === currentYear) {
        expenseData[date.getMonth()] += amount;
      }
    });

    const netAssetValue = assets.reduce((sum: number, a: any) => sum + (Number(a.unit_price) * a.stock_count), 0);
    
    // Calculate Net Efficiency (Revenue vs Expenses ratio)
    const netEfficiency = totalExpenses > 0 ? (totalRevenue / (totalRevenue + totalExpenses)) * 100 : 100;

    // Calculate Project Health Risks
    const now = new Date();
    const healthRisks = (projects as any[]).map((p: any) => {
      const isBreach = p.dueDate && now > new Date(p.dueDate);
      const pendingMilestones = (p.milestones || []).filter((m: any) => m.status !== 'COMPLETED');
      const overdueMilestones = pendingMilestones.filter((m: any) => m.dueDate && now > new Date(m.dueDate));
      
      let healthScore = 100;
      if (isBreach) healthScore -= 50;
      healthScore -= (overdueMilestones.length * 10);
      
      return {
        id: p.id,
        title: p.title,
        client: p.client?.businessName || 'N/A',
        healthScore: Math.max(0, healthScore),
        status: p.status,
        overdueCount: overdueMilestones.length
      };
    }).sort((a, b) => a.healthScore - b.healthScore).slice(0, 5);

    const chartData = {
      labels: months,
      datasets: [
        {
          label: 'Revenue',
          data: revenueData,
          backgroundColor: '#ffd165',
          borderColor: '#ffd165',
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Operating Costs',
          data: expenseData,
          backgroundColor: '#ef476f',
          borderColor: '#ef476f',
          fill: true,
          tension: 0.4,
        },
      ],
    };

    res.json({
      restricted: false,
      chartData,
      totalRevenue,
      totalExpenses,
      netAssetValue,
      netEfficiency,
      healthRisks,
      recentInvoices,
      transactionCount: invoices.length,
      netProfit: totalRevenue - totalExpenses,
      summary: {
        activeProjects: projects.length,
        inventoryItems: assets.length,
        activeModules: 4
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch executive report' });
  }
};

export const getNotifications = async (req: Request, res: Response) => {
  try {
    const notifications: any[] = [];
    
    const [breachedProjects, recentInvoices] = await Promise.all([
      prisma.decorProject.findMany({
        where: { 
          dueDate: { lt: new Date() },
          status: { not: 'COMPLETED' }
        },
        take: 5
      }).catch(() => []),
      prisma.invoice.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { client: { select: { businessName: true } } }
      }).catch(() => []),
    ]);

    breachedProjects.forEach((proj: any) => {
      notifications.push({
        id: `SLA-${proj.id.slice(-4)}`,
        type: 'CRITICAL',
        title: `Contract SLA Breach: ${proj.title}`,
        msg: `Project has exceeded its target deadline. Status: ${proj.status}.`,
        time: 'Urgent',
        action: 'View Project'
      });
    });

    recentInvoices.forEach((inv: any) => {
      notifications.push({
        id: `INV-${inv.id.slice(-4)}`,
        type: 'SYSTEM',
        title: `Transaction: ${inv.invoiceNumber}`,
        msg: `Status: ${inv.payment_status} (₹${Number(inv.total_amount).toLocaleString()}) for ${inv.client?.businessName}.`,
        time: 'Recent',
        action: 'View Invoice'
      });
    });

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch terminal notifications' });
  }
};

export const globalSearch = async (req: Request, res: Response) => {
  const { q } = req.query;
  if (!q) return res.json({ results: [] });

  const query = String(q);

  try {
    const [projects, machinery, clients] = await Promise.all([
      prisma.decorProject.findMany({
        where: { title: { contains: query } },
        take: 5,
        include: { client: { select: { businessName: true } } }
      } as any).catch(() => []),
      prisma.machinery.findMany({
        where: { name: { contains: query } },
        take: 5
      }).catch(() => []),
      prisma.clientProfile.findMany({
        where: { 
          OR: [
            { businessName: { contains: query } },
            { contactName: { contains: query } }
          ]
        },
        take: 5
      }).catch(() => [])
    ]);

    const results = [
      ...projects.map((p: any) => ({ id: p.id, title: p.title, type: 'PROJECT', path: `/projects/${p.id}`, sub: p.client?.businessName })),
      ...machinery.map((m: any) => ({ id: m.id, title: m.name, type: 'ASSET', path: `/inventory/${m.id}`, sub: m.model })),
      ...clients.map((c: any) => ({ id: c.id, title: c.businessName || c.contactName, type: 'CLIENT', path: '/leads', sub: c.contactEmail }))
    ];

    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: 'Global search failed' });
  }
};

export const exportReport = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const now = new Date();
    const currentYear = now.getFullYear();
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    const [projects, assets, invoices, expenses, clients] = await Promise.all([
      (prisma.decorProject as any).findMany({ include: { client: true, milestones: true }, orderBy: { createdAt: 'desc' } }).catch(() => []),
      prisma.machinery.findMany({ orderBy: { createdAt: 'desc' } }).catch(() => []),
      prisma.invoice.findMany({ include: { client: { select: { businessName: true } }, project: { select: { title: true } } }, orderBy: { createdAt: 'desc' }, take: 50 }).catch(() => []),
      prisma.expense.findMany({ orderBy: { date: 'desc' } }).catch(() => []),
      prisma.clientProfile.findMany().catch(() => [])
    ]);

    const revenueByMonth = new Array(12).fill(0);
    const expenseByMonth = new Array(12).fill(0);
    let totalRevenue = 0, totalExpenses = 0;

    invoices.forEach((inv: any) => {
      const amt = Number(inv.total_amount);
      totalRevenue += amt;
      const d = new Date(inv.createdAt);
      if (d.getFullYear() === currentYear) revenueByMonth[d.getMonth()] += amt;
    });

    expenses.forEach((exp: any) => {
      const amt = Number(exp.amount);
      totalExpenses += amt;
      const d = new Date(exp.date);
      if (d.getFullYear() === currentYear) expenseByMonth[d.getMonth()] += amt;
    });

    const projectRows = projects.map((p: any) => {
      const total = p.milestones?.length || 0;
      const done = p.milestones?.filter((m: any) => m.status === 'COMPLETED').length || 0;
      return {
        title: p.title,
        client: p.client?.businessName || 'N/A',
        status: p.status,
        budget: Number(p.budget),
        dueDate: p.dueDate ? new Date(p.dueDate).toLocaleDateString('en-IN') : 'N/A',
        health: total > 0 ? Math.round((done / total) * 100) : 100,
        overdue: !!(p.dueDate && new Date(p.dueDate) < now && p.status !== 'COMPLETED')
      };
    });

    const expenseByCategory: Record<string, number> = {};
    expenses.forEach((e: any) => {
      expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + Number(e.amount);
    });

    res.json({
      generatedAt: now.toISOString(),
      year: currentYear,
      summary: {
        totalRevenue,
        totalExpenses,
        netProfit: totalRevenue - totalExpenses,
        totalProjects: projects.length,
        activeProjects: projects.filter((p: any) => p.status !== 'COMPLETED').length,
        totalClients: clients.length,
        totalAssets: assets.length,
        totalStockUnits: assets.reduce((s: number, a: any) => s + a.stock_count, 0)
      },
      monthlyRevenue: months.map((m, i) => ({ month: m, revenue: revenueByMonth[i], expense: expenseByMonth[i] })),
      projects: projectRows,
      inventory: assets.slice(0, 20).map((a: any) => ({
        name: a.name, model: a.model, category: a.category,
        stock: a.stock_count, minStock: a.min_stock,
        unitPrice: Number(a.unit_price),
        totalValue: Number(a.unit_price) * a.stock_count,
        status: a.stock_count <= a.min_stock ? 'LOW' : 'OK'
      })),
      recentInvoices: invoices.slice(0, 15).map((inv: any) => ({
        number: inv.invoiceNumber,
        client: inv.client?.businessName || 'N/A',
        project: inv.project?.title || 'Standalone',
        total: Number(inv.total_amount),
        status: inv.payment_status,
        date: new Date(inv.createdAt).toLocaleDateString('en-IN')
      })),
      expenseByCategory
    });
  } catch (error) {
    console.error('[EXPORT_REPORT]', error);
    res.status(500).json({ error: 'Failed to generate export data' });
  }
};

export const sendBroadcast = async (req: Request, res: Response) => {
  const { title, message, type, target } = req.body;
  const senderId = (req as any).user.id;

  if (!title || !message) {
    return res.status(400).json({ error: 'Title and message are required' });
  }

  try {
    // 1. Create the Broadcast record for history
    const broadcast = await prisma.broadcast.create({
      data: {
        title,
        message,
        type: type || 'INFO',
        target: target || 'ALL',
        senderId
      }
    });

    // 2. Find target users
    const whereClause: any = {};
    if (target && target !== 'ALL') {
      whereClause.role = target;
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      select: { id: true }
    });

    // 3. Create notifications for all target users
    if (users.length > 0) {
      await prisma.notification.createMany({
        data: users.map((u: { id: string }) => ({
          userId: u.id,
          title,
          message,
          type: type || 'INFO'
        }))
      });
    }

    res.json({ 
      success: true, 
      message: `Broadcast sent to ${users.length} users.`,
      broadcast 
    });
  } catch (error) {
    console.error('[SEND_BROADCAST]', error);
    res.status(500).json({ error: 'Failed to dispatch broadcast message' });
  }
};

export const getBroadcastHistory = async (req: Request, res: Response) => {
  try {
    const history = await prisma.broadcast.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        sender: {
          select: { name: true, email: true }
        }
      },
      take: 50
    });
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch broadcast history' });
  }
};

export const getMenuPermissions = async (req: Request, res: Response) => {
  try {
    const permissions = await prisma.menuPermission.findMany();
    res.json(permissions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch menu permissions' });
  }
};

export const updateMenuPermission = async (req: Request, res: Response) => {
  const { role, menuKey, isVisible } = req.body;
  try {
    const permission = await prisma.menuPermission.upsert({
      where: {
        role_menuKey: {
          role,
          menuKey
        }
      },
      update: { isVisible },
      create: { role, menuKey, isVisible }
    });
    res.json(permission);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update menu permission' });
  }
};

export const getEmergencyStatus = async (req: Request, res: Response) => {
  try {
    const config = await prisma.systemConfig.findUnique({
      where: { key: 'EMERGENCY_LOCK' }
    });
    res.json({ status: config ? config.value : 'INACTIVE' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch emergency status' });
  }
};

export const toggleEmergencyOverride = async (req: Request, res: Response) => {
  const { status } = req.body; // 'ACTIVE' or 'INACTIVE'
  try {
    const config = await prisma.systemConfig.upsert({
      where: { key: 'EMERGENCY_LOCK' },
      update: { value: status },
      create: { key: 'EMERGENCY_LOCK', value: status }
    });

    await logSecurityEvent((req as any).user.id, 'EMERGENCY_OVERRIDE_TOGGLED', `System lock set to ${status}`, req);

    res.json({ success: true, status: config.value });
  } catch (error) {
    res.status(500).json({ error: 'Emergency override failed' });
  }
};



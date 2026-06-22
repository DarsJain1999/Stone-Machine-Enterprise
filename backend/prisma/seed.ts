/// <reference types="node" />
import { PrismaClient, Role, ProjectStatus, PaymentStatus, PaymentMethod, ExpenseCategory, MachineryCategory } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Stone & Machine Enterprise Database...');

  // Clear existing data
  await prisma.procurement.deleteMany();
  await prisma.projectMilestone.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.decorProject.deleteMany();
  await prisma.clientProfile.deleteMany();
  await prisma.machinery.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.studioRequest.deleteMany();

  // 1. Seed Machinery
  const assets = [
    { name: 'CNC Stone Router', model: 'Router-X1', category: MachineryCategory.ROUTING, stock_count: 5, min_stock: 2, unit_price: 850000 },
    { name: 'Waterjet Cutter', model: 'Cutter-Pro', category: MachineryCategory.CUTTING, stock_count: 3, min_stock: 5, unit_price: 2200000 },
    { name: 'Edge Polishing Machine', model: 'Polisher-Z', category: MachineryCategory.POLISHING, stock_count: 12, min_stock: 5, unit_price: 320000 },
    { name: 'Heavy Duty Crane', model: 'Lift-Master 5000', category: MachineryCategory.LOGISTICS, stock_count: 2, min_stock: 1, unit_price: 4500000 },
    { name: 'Industrial Polisher', model: 'Gloss-Max 500', category: MachineryCategory.POLISHING, stock_count: 8, min_stock: 3, unit_price: 150000 },
  ];

  for (const asset of assets) {
    await prisma.machinery.create({ data: asset });
  }
  console.log('Machinery seeded.');

  // 2. Seed Clients
  const clients = [
    { businessName: 'Skyline Architects', contactName: 'John Doe', contactEmail: 'john@skyline.com', phone: '9876543210', address: 'Mumbai, Maharashtra', category: 'ARCHITECT' },
    { businessName: 'Green Build Construction', contactName: 'Jane Smith', contactEmail: 'jane@greenbuild.com', phone: '9876543211', address: 'Bangalore, Karnataka', category: 'CONTRACTOR' },
    { businessName: 'Elite Residences', contactName: 'Robert Brown', contactEmail: 'robert@elite.com', phone: '9876543212', address: 'Delhi, NCR', category: 'DEVELOPER' },
    { businessName: 'Nexus Interiors', contactName: 'Alice Wilson', contactEmail: 'alice@nexus.com', phone: '9876543213', address: 'Pune, Maharashtra', category: 'DESIGNER' },
    { businessName: 'Classic Stone Co.', contactName: 'Charlie Davis', contactEmail: 'charlie@classicstone.com', phone: '9876543214', address: 'Jaipur, Rajasthan', category: 'SUPPLIER' },
  ];

  const createdClients = [];
  for (const client of clients) {
    const c = await prisma.clientProfile.create({ data: client });
    createdClients.push(c);
  }
  console.log('Clients seeded.');

  // 3. Seed Projects
  const projects = [
    { title: 'The Grand Atrium', status: ProjectStatus.PROCESSING, budget: 15000000, clientId: createdClients[0].id, syncState: 'ACTIVE', secureCommsEnabled: true },
    { title: 'Eco-Park Paving', status: ProjectStatus.ENQUIRY, budget: 4500000, clientId: createdClients[1].id, syncState: 'IDLE', secureCommsEnabled: false },
    { title: 'Luxury Villa Stone Work', status: ProjectStatus.INSTALLING, budget: 8500000, clientId: createdClients[2].id, syncState: 'ACTIVE', secureCommsEnabled: true },
    { title: 'Corporate HQ Facade', status: ProjectStatus.COMPLETED, budget: 25000000, clientId: createdClients[3].id, syncState: 'ARCHIVED', secureCommsEnabled: true },
  ];

  const createdProjects = [];
  for (const project of projects) {
    const p = await prisma.decorProject.create({ data: project });
    createdProjects.push(p);

    // Seed Milestones
    await prisma.projectMilestone.createMany({
      data: [
        { title: 'Material Procurement', status: 'COMPLETED', projectId: p.id, dueDate: new Date() },
        { title: 'Fabrication Start', status: 'PENDING', projectId: p.id, dueDate: new Date(Date.now() + 86400000 * 7) },
      ]
    });
  }
  console.log('Projects and Milestones seeded.');

  // 4. Seed Invoices
  await prisma.invoice.createMany({
    data: [
      { invoiceNumber: 'INV-001', total_amount: 500000, paid_amount: 500000, balance_due: 0, payment_status: PaymentStatus.PAID, clientId: createdClients[0].id, projectId: createdProjects[0].id },
      { invoiceNumber: 'INV-002', total_amount: 1200000, paid_amount: 400000, balance_due: 800000, payment_status: PaymentStatus.PARTIAL, clientId: createdClients[1].id, projectId: createdProjects[1].id },
      { invoiceNumber: 'INV-003', total_amount: 850000, paid_amount: 0, balance_due: 850000, payment_status: PaymentStatus.PENDING, clientId: createdClients[2].id, projectId: createdProjects[2].id },
    ]
  });
  console.log('Invoices seeded.');

  // 5. Seed Expenses
  await prisma.expense.createMany({
    data: [
      { category: ExpenseCategory.RAW_MATERIAL, amount: 250000, description: 'Marble Slab Purchase' },
      { category: ExpenseCategory.UTILITIES, amount: 45000, description: 'Electricity - Factory' },
      { category: ExpenseCategory.SALARY, amount: 1200000, description: 'Monthly Staff Payroll' },
    ]
  });
  console.log('Expenses seeded.');

  console.log('Seeding Complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

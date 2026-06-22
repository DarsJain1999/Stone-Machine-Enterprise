import { Request, Response } from 'express';
import { prisma } from '../prisma';

export const getInventory = async (req: Request, res: Response) => {
  try {
    const assets = await prisma.machinery.findMany();
    
    const formattedAssets = assets.map((asset: any) => {
      const status = asset.stock_count <= asset.min_stock ? 'RE-STOCK' : 'OPTIMAL';
      return {
        ...asset,
        status,
        total_value: Number(asset.unit_price) * asset.stock_count
      };
    });

    const netAssetValue = formattedAssets.reduce((sum: number, asset: any) => sum + asset.total_value, 0);

    res.json({
      assets: formattedAssets,
      totalAssets: assets.reduce((sum: number, a: any) => sum + a.stock_count, 0),
      lowStockItems: formattedAssets.filter((a: any) => a.status === 'RE-STOCK').length,
      netAssetValue
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
};

export const logAsset = async (req: Request, res: Response) => {
  const { name, model, category, stock_count, min_stock, unit_price, image } = req.body;

  try {
    await prisma.$connect();
    const asset = await prisma.machinery.create({
      data: {
        name: String(name),
        model: String(model),
        category: category || 'OTHER',
        stock_count: Number(stock_count || 0),
        min_stock: Number(min_stock || 0),
        unit_price: Number(unit_price || 0),
        image: image || null
      } as any,
    });

    res.status(201).json({ 
      message: 'Asset Logged into Ledger', 
      asset,
      toast: 'Commit to Ledger Successful' 
    });
  } catch (error: any) {
    console.error('[LOG_ASSET_ERROR]', error);
    
    if (error.code === 'P1017') {
      return res.status(503).json({ 
        error: 'DATABASE_CONNECTION_LOST', 
        details: 'The database server closed the connection. This is likely because the image file is too large for the MySQL configuration.',
        code: 'P1017'
      });
    }

    res.status(400).json({ 
      error: 'Failed to log asset into ledger',
      details: error.message 
    });
  }
};

export const inspectAsset = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const asset = await prisma.machinery.findUnique({
      where: { id: String(id) },
    });

    if (!asset) {
      return res.status(404).json({ error: 'Asset Not Found' });
    }

    const status = asset.stock_count <= asset.min_stock ? 'RE-STOCK' : 'OPTIMAL';
    const coreStatus = asset.stock_count > 0 ? 'CORE STATUS: NOMINAL' : 'CORE STATUS: CRITICAL';

    res.json({
      ...asset,
      status,
      coreStatus,
      total_value: Number(asset.unit_price) * asset.stock_count
    });
  } catch (error) {
    res.status(500).json({ error: 'Inspect node handshake failed' });
  }
};

export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const assets = await prisma.machinery.findMany({
      select: {
        unit_price: true,
        stock_count: true,
        createdAt: true
      }
    });

    // Simple monthly aggregation
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const spends = new Array(12).fill(0);

    assets.forEach((asset: any) => {
      const month = new Date(asset.createdAt).getMonth();
      spends[month] += Number(asset.unit_price) * asset.stock_count;
    });

    res.json({
      labels: months,
      data: spends
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};
export const updateAsset = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { stock_count, min_stock, unit_price, name, model, category, image } = req.body;

  try {
    const data: any = {};
    if (stock_count !== undefined) data.stock_count = Number(stock_count);
    if (min_stock !== undefined) data.min_stock = Number(min_stock);
    if (unit_price !== undefined) data.unit_price = Number(unit_price);
    if (name) data.name = name;
    if (model) data.model = model;
    if (category) data.category = category;
    if (image !== undefined) data.image = image;

    const asset = await prisma.machinery.update({
      where: { id: String(id) },
      data: data as any,
    });

    const status = asset.stock_count <= asset.min_stock ? 'RE-STOCK' : 'OPTIMAL';
    res.json({ ...asset, status });
  } catch (error) {
    res.status(400).json({ error: 'Failed to update asset node' });
  }
};

export const initiateProcurement = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { quantity, notes } = req.body;

  try {
    const asset = await prisma.machinery.findUnique({ where: { id: String(id) } });
    if (!asset) return res.status(404).json({ error: 'Asset Not Found' });

    const procurement = await (prisma as any).procurement.create({
      data: {
        materialName: `AUTO_REPLENISH: ${asset.name}`,
        quantity: Number(quantity || 10),
        unit: 'UNITS',
        unitPrice: asset.unit_price,
        totalPrice: Number(quantity || 10) * Number(asset.unit_price),
        supplier: 'GLOBAL_FLEET_LOGISTICS',
        status: 'TRANSIT',
      },
    });

    await prisma.expense.create({
      data: {
        category: 'RAW_MATERIAL',
        amount: Number(quantity || 10) * Number(asset.unit_price),
        description: `Automated Procurement for ${asset.name}: ${notes || ''}`,
      }
    });

    res.status(201).json(procurement);
  } catch (error) {
    res.status(400).json({ error: 'Failed to initiate procurement cycle' });
  }
};

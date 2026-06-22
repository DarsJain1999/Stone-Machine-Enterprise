import { Request, Response } from 'express';
import { prisma } from '../prisma';
import bcrypt from 'bcryptjs';

export const getAllUsers = async (req: Request, res: Response) => {
  const { role, active, search } = req.query;
  
  try {
    const where: any = {};
    if (role) where.role = role as string;
    if (active) where.active = active === 'true';
    if (search) {
      const searchStr = search as string;
      where.OR = [
        { name: { contains: searchStr } },
        { email: { contains: searchStr } }
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        active: true,
        createdAt: true,
        profileImage: true
      } as any,
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { name, email, role, active } = req.body;
  
  try {
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { name, email, role, active } as any
    });
    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update user' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  try {
    await prisma.user.delete({ where: { id } });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete user' });
  }
};

export const createUser = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'CUSTOMER'
      }
    });
    res.json({ message: 'User created successfully', userId: user.id });
  } catch (error: any) {
    console.error('User creation error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Email address is already registered' });
    }
    res.status(400).json({ error: 'User creation failed: ' + error.message });
  }
};

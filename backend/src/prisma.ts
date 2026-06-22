import { PrismaClient } from '@prisma/client';

// Use a type assertion to ensure the compiler doesn't block newly added models
// while the IDE cache is refreshing.
export const prisma = new PrismaClient() as any;

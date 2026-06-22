import { Request } from 'express';
import { prisma } from '../prisma';

export const logSecurityEvent = async (
  userId: string, 
  action: string, 
  details: string, 
  req?: Request
) => {
  try {
    const ipAddress = req?.ip || req?.headers['x-forwarded-for']?.toString() || 'INTERNAL';
    const userAgent = req?.headers['user-agent'] || 'UNKNOWN';

    await prisma.auditLog.create({
      data: {
        userId,
        action,
        details,
        ipAddress,
        userAgent
      }
    });
  } catch (error) {
    console.error('[AUDIT_LOG_ERROR]', error);
  }
};

import { Request, Response } from 'express';
import { prisma } from '../prisma';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import { logSecurityEvent } from '../utils/audit';

export const setupMFA = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const secret = speakeasy.generateSecret({
      name: `Equinox Portal (${user.email})`
    });

    // Store secret temporarily or permanently (we'll store it permanently but not enable MFA yet)
    await prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: secret.base32 }
    });

    const qrCodeData = await qrcode.toDataURL(secret.otpauth_url || '');

    await logSecurityEvent(userId, 'MFA_SETUP_INITIATED', 'User started MFA setup process', req);

    res.json({
      secret: secret.base32,
      qrCode: qrCodeData
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to setup MFA' });
  }
};

export const verifyAndEnableMFA = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { token } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.mfaSecret) return res.status(400).json({ error: 'MFA setup not found' });

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token
    });

    if (verified) {
      await prisma.user.update({
        where: { id: userId },
        data: { mfaEnabled: true }
      });

      await logSecurityEvent(userId, 'MFA_ENABLED', 'User successfully enabled Multi-Factor Authentication', req);

      res.json({ message: 'MFA enabled successfully' });
    } else {
      res.status(400).json({ error: 'Invalid verification token' });
    }
  } catch (error) {
    res.status(500).json({ error: 'MFA verification failed' });
  }
};

export const disableMFA = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { mfaEnabled: false, mfaSecret: null }
    });

    await logSecurityEvent(userId, 'MFA_DISABLED', 'User disabled Multi-Factor Authentication', req);

    res.json({ message: 'MFA disabled' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to disable MFA' });
  }
};

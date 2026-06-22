import { Request, Response } from 'express';
import { prisma } from '../prisma';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';

export const register = async (req: Request, res: Response) => {
  const { email, password, name, role } = req.body;

  try {
    const hashedPassword = await argon2.hash(password);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: role || 'CUSTOMER',
      },
    });

    res.status(201).json({ message: 'User registered successfully', userId: user.id });
  } catch (error) {
    res.status(400).json({ error: 'User already exists or invalid data' });
  }
};

import { logSecurityEvent } from '../utils/audit';
import speakeasy from 'speakeasy';

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (user && (await argon2.verify(user.password, password))) {
      // If MFA is enabled, return a partial success and wait for code
      if (user.mfaEnabled) {
        // Create a temporary token for MFA verification
        const mfaSessionToken = jwt.sign(
          { id: user.id, isMfaPending: true },
          process.env.JWT_SECRET || 'stone_portal_secret_key_2026',
          { expiresIn: '5m' }
        );

        await logSecurityEvent(user.id, 'LOGIN_MFA_CHALLENGE', 'User passed password check, awaiting MFA code', req);

        return res.json({
          mfaRequired: true,
          mfaToken: mfaSessionToken,
          user: { id: user.id, email: user.email, name: user.name }
        });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || 'stone_portal_secret_key_2026',
        { expiresIn: '24h' }
      );

      await logSecurityEvent(user.id, 'LOGIN_SUCCESS', 'Successful login', req);

      res.json({
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      });
    } else {
      if (user) await logSecurityEvent(user.id, 'LOGIN_FAILURE', 'Invalid password attempt', req);
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
};

export const verifyLoginMFA = async (req: Request, res: Response) => {
  const { mfaToken, code } = req.body;

  try {
    const decoded: any = jwt.verify(mfaToken, process.env.JWT_SECRET || 'stone_portal_secret_key_2026');
    if (!decoded.isMfaPending) return res.status(401).json({ error: 'Invalid MFA session' });

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user || !user.mfaSecret) return res.status(401).json({ error: 'User or MFA secret not found' });

    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: code
    });

    if (verified) {
      const finalToken = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || 'stone_portal_secret_key_2026',
        { expiresIn: '24h' }
      );

      await logSecurityEvent(user.id, 'LOGIN_SUCCESS_MFA', 'Successful login with MFA', req);

      res.json({
        token: finalToken,
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      });
    } else {
      await logSecurityEvent(user.id, 'LOGIN_FAILURE_MFA', 'Invalid MFA code attempt', req);
      res.status(401).json({ error: 'Invalid MFA code' });
    }
  } catch (error) {
    res.status(401).json({ error: 'MFA session expired or invalid' });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, role: true, theme: true, profileImage: true, createdAt: true } as any,
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { name, email, password } = req.body;

  try {
    const data: any = { name, email, theme: req.body.theme };
    
    if (req.body.profileImage) {
      data.profileImage = req.body.profileImage;
    }

    if (password) {
      data.password = await argon2.hash(password);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, name: true, role: true, theme: true, profileImage: true, createdAt: true } as any,
    });

    res.json(updatedUser);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Email already in use' });
    }
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Security best practice: don't reveal if user exists
      return res.json({ message: 'If this email is registered, a reset token has been sent.' });
    }

    const resetToken = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit token
    const tokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry: tokenExpiry
      }
    });

    // In a real app, send email here. For now, we simulate.
    console.log(`[SECURITY] Password Reset Token for ${email}: ${resetToken}`);
    
    await logSecurityEvent(user.id, 'PASSWORD_RESET_REQUESTED', `Token generated for ${email}`, req);

    res.json({ message: 'Reset token dispatched to your security email.', dev_token: resetToken });
  } catch (error) {
    res.status(500).json({ error: 'Recovery protocol failure' });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  const { email, token, newPassword } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.resetToken !== token || !user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
      return res.status(400).json({ error: 'Invalid or expired recovery token' });
    }

    const hashedPassword = await argon2.hash(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null
      }
    });

    await logSecurityEvent(user.id, 'PASSWORD_RESET_SUCCESS', `Password reset successfully for ${email}`, req);

    res.json({ message: 'Access restored. You can now login with your new credentials.' });
  } catch (error) {
    res.status(500).json({ error: 'Reset protocol failure' });
  }
};

import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import {
  AuthenticatedRequest,
  AdminJwtPayload,
} from '../middlewares/authAdmin';
import { AppError } from '../middlewares/errorHandler';

const loginSchema = z.object({
  email: z.string().email('Ingresá un correo válido.'),
  password: z.string().min(1, 'Ingresá tu contraseña.'),
});

export async function loginAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) {
      throw new AppError('Correo o contraseña incorrectos.', 401);
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      throw new AppError('Correo o contraseña incorrectos.', 401);
    }

    const payload: AdminJwtPayload = {
      sub: admin.id,
      email: admin.email,
      name: admin.name,
    };

    const signOptions: SignOptions = {
      expiresIn: env.jwt.expiresIn as SignOptions['expiresIn'],
    };

    const token = jwt.sign(payload, env.jwt.secret, signOptions);

    res.json({
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.admin) {
      throw new AppError('Sesión no iniciada.', 401);
    }
    res.json({
      admin: {
        id: req.admin.sub,
        name: req.admin.name,
        email: req.admin.email,
      },
    });
  } catch (err) {
    next(err);
  }
}

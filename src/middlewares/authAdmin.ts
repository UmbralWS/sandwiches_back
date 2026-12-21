import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AdminJwtPayload {
  sub: number;
  email: string;
  name: string;
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminJwtPayload;
}

export function authAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Sesión no iniciada o inválida.' });
    return;
  }

  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, env.jwt.secret) as unknown as AdminJwtPayload;
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Tu sesión expiró. Volvé a ingresar.' });
  }
}

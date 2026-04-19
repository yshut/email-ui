import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getUserById } from '../db/database.js';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    username: string;
    domain: string;
    display_name?: string;
  };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: number; email: string; username: string; domain: string;
    };
    const user = getUserById(payload.id) as { id: number; email: string; username: string; domain: string; display_name?: string } | undefined;
    if (!user) {
      return res.status(401).json({ success: false, error: 'User not found' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
}

export function generateToken(user: { id: number; email: string; username: string; domain: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, username: user.username, domain: user.domain },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

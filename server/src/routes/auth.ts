import { Router, Response } from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { getUserByEmail, createUser, domainExists, createDomain, getAllDomains } from '../db/database.js';
import { authMiddleware, generateToken, type AuthRequest } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  username: z.string().min(3).max(32).regex(/^[a-z0-9._-]+$/),
  domain: z.string().min(3).max(128),
  password: z.string().min(6).max(128),
  displayName: z.string().min(1).max(64).optional(),
});

router.post('/register', async (req, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: parsed.error.message });
  }

  const { username, domain, password, displayName } = parsed.data;
  const email = `${username}@${domain}`;

  const existing = getUserByEmail(email);
  if (existing) {
    return res.status(409).json({ success: false, error: 'Email already registered' });
  }

  const domainFound = domainExists(domain);
  const isDomainValid = domainFound || domain === process.env.DEFAULT_DOMAIN || domain === 'localhost';
  if (!isDomainValid) {
    return res.status(400).json({ success: false, error: `Domain "${domain}" is not registered. Please add it first.` });
  }

  if (!domainFound) {
    createDomain(domain, false);
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = createUser(email, username, domain, passwordHash, displayName || username);
    const token = generateToken(user as { id: number; email: string; username: string; domain: string });

    return res.status(201).json({
      success: true,
      user: { id: (user as { id: number }).id, email: (user as { email: string }).email },
      token,
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

router.post('/login', async (req, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: parsed.error.message });
  }

  const { email, password } = parsed.data;
  const user = getUserByEmail(email) as { id: number; email: string; username: string; domain: string; password_hash: string } | undefined;

  if (!user) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }

  const token = generateToken(user);
  return res.json({
    success: true,
    user: { id: user.id, email: user.email, username: user.username, domain: user.domain },
    token,
  });
});

router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
  return res.json({ success: true, user: req.user });
});

export default router;

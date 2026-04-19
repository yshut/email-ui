import { Router, Response } from 'express';
import { z } from 'zod';
import { getAllDomains, createDomain, domainExists } from '../db/database.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', (req, res) => {
  const domains = getAllDomains();
  return res.json({ success: true, domains });
});

router.post('/', authMiddleware, (req, res) => {
  const schema = z.object({ domain: z.string().min(3).max(128) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: parsed.error.message });
  }

  const { domain } = parsed.data;
  const existing = domainExists(domain);
  if (existing) {
    return res.status(409).json({ success: false, error: 'Domain already exists' });
  }

  createDomain(domain, false);
  return res.status(201).json({ success: true });
});

export default router;

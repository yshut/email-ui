import { Router, Response } from 'express';
import { z } from 'zod';
import db from '../db/database.js';
import { getMessages, getMessageById, createMessage, markAsRead, softDeleteMessage, getUserByEmail, searchUsers } from '../db/database.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

router.get('/inbox', (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
  const result = getMessages(req.user!.id, 'INBOX', page, limit);
  return res.json({ success: true, messages: result.messages, total: result.total, page, limit });
});

router.get('/sent', (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
  const result = getMessages(req.user!.id, 'SENT', page, limit);
  return res.json({ success: true, messages: result.messages, total: result.total, page, limit });
});

router.get('/draft', (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
  const result = getMessages(req.user!.id, 'DRAFT', page, limit);
  return res.json({ success: true, messages: result.messages, total: result.total, page, limit });
});

router.get('/trash', (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
  const result = getMessages(req.user!.id, 'TRASH', page, limit);
  return res.json({ success: true, messages: result.messages, total: result.total, page, limit });
});

router.get('/message/:id', (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const message = getMessageById(id, req.user!.id) as Record<string, unknown> | undefined;

  if (!message) {
    return res.status(404).json({ success: false, error: 'Message not found' });
  }

  if (message.to_user_id === req.user!.id && !(message.is_read as number)) {
    markAsRead(id, req.user!.id);
    message.is_read = 1;
  }

  return res.json({ success: true, message });
});

const sendSchema = z.object({
  to: z.string().min(1),
  subject: z.string().optional().default(''),
  body: z.string().min(1),
  bodyHtml: z.string().optional(),
  isDraft: z.boolean().optional().default(false),
});

router.post('/send', (req: AuthRequest, res: Response) => {
  const parsed = sendSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, error: parsed.error.message });
  }

  const { to, subject, body, bodyHtml, isDraft } = parsed.data;

  const recipient = getUserByEmail(to) as { id: number } | undefined;
  if (!recipient && !isDraft) {
    return res.status(404).json({ success: false, error: 'Recipient not found' });
  }

  const message = createMessage(
    req.user!.id,
    recipient?.id ?? null,
    req.user!.email,
    to,
    subject || '',
    body,
    bodyHtml || null,
    isDraft ? 'DRAFT' : 'SENT',
    isDraft
  );

  return res.status(201).json({ success: true, message });
});

router.put('/message/:id/read', (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  markAsRead(id, req.user!.id);
  return res.json({ success: true });
});

router.put('/message/:id/unread', (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  db.prepare('UPDATE messages SET is_read = 0 WHERE id = ? AND (from_user_id = ? OR to_user_id = ?)').run(id, req.user!.id, req.user!.id);
  return res.json({ success: true });
});

router.delete('/message/:id', (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  softDeleteMessage(id, req.user!.id);
  return res.json({ success: true });
});

router.get('/search/users', (req: AuthRequest, res: Response) => {
  const query = (req.query.q as string) || '';
  if (query.length < 1) return res.json({ success: true, users: [] });
  const users = searchUsers(query, req.user!.domain);
  return res.json({ success: true, users });
});

export default router;

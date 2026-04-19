import Database from 'better-sqlite3';
import { readFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbDir = join(__dirname, '../../data');
if (!existsSync(dbDir)) mkdirSync(dbDir, { recursive: true });

const dbPath = process.env.DB_PATH || join(dbDir, 'mailserver.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8');
db.exec(schema);

export default db;
export { db as getDb };

export function getUserByEmail(email: string) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

export function getUserById(id: number) {
  return db.prepare('SELECT id, email, username, domain, display_name, is_active, created_at FROM users WHERE id = ?').get(id);
}

export function createUser(email: string, username: string, domain: string, passwordHash: string, displayName: string) {
  const stmt = db.prepare('INSERT INTO users (email, username, domain, password_hash, display_name, created_at) VALUES (?, ?, ?, ?, ?, ?)');
  const result = stmt.run(email, username, domain, passwordHash, displayName, Date.now());
  return getUserById(result.lastInsertRowid as number);
}

export function domainExists(domain: string) {
  return db.prepare('SELECT * FROM domains WHERE domain = ? AND is_active = 1').get(domain);
}

export function createDomain(domain: string, isVerified = false) {
  db.prepare('INSERT OR IGNORE INTO domains (domain, is_verified, is_active, created_at) VALUES (?, ?, 1, ?)').run(domain, isVerified ? 1 : 0, Date.now());
}

export function getAllDomains() {
  return db.prepare('SELECT * FROM domains ORDER BY created_at DESC').all();
}

export function getMessages(userId: number, folder: string, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  let where: string;
  if (folder === 'SENT') {
    where = 'from_user_id = ? AND is_deleted = 0 AND is_draft = 0';
  } else if (folder === 'DRAFT') {
    where = 'from_user_id = ? AND is_draft = 1 AND is_deleted = 0';
  } else if (folder === 'TRASH') {
    where = '((from_user_id = ? OR to_user_id = ?) AND is_deleted = 1)';
  } else {
    where = 'to_user_id = ? AND is_deleted = 0 AND is_draft = 0';
  }

  const countParams = folder === 'TRASH' ? [userId, userId] : [userId];
  const countRow = db.prepare(`SELECT COUNT(*) as total FROM messages WHERE ${where}`).get(...countParams) as { total: number };

  const msgParams = folder === 'TRASH' ? [userId, userId, limit, offset] : [userId, limit, offset];
  const messages = db.prepare(
    `SELECT id, uuid, from_address, to_address, subject, body_text, is_read, is_draft, folder, created_at
     FROM messages WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
  ).all(...msgParams);

  return { messages, total: countRow.total };
}

export function getMessageById(id: number, userId: number) {
  return db.prepare(
    'SELECT * FROM messages WHERE id = ? AND (from_user_id = ? OR to_user_id = ?)'
  ).get(id, userId, userId);
}

export function createMessage(
  fromUserId: number,
  toUserId: number | null,
  fromAddress: string,
  toAddress: string,
  subject: string,
  bodyText: string,
  bodyHtml: string | null,
  folder: string,
  isDraft = false
) {
  const uuid = uuidv4();
  const stmt = db.prepare(
    'INSERT INTO messages (uuid, from_user_id, to_user_id, from_address, to_address, subject, body_text, body_html, folder, is_draft, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const result = stmt.run(uuid, fromUserId, toUserId ?? null, fromAddress, toAddress, subject, bodyText, bodyHtml, folder, isDraft ? 1 : 0, Date.now());
  return db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid);
}

export function markAsRead(id: number, userId: number) {
  db.prepare('UPDATE messages SET is_read = 1 WHERE id = ? AND (from_user_id = ? OR to_user_id = ?)').run(id, userId, userId);
}

export function softDeleteMessage(id: number, userId: number) {
  db.prepare('UPDATE messages SET is_deleted = 1 WHERE id = ? AND (from_user_id = ? OR to_user_id = ?)').run(id, userId, userId);
}

export function getContacts(userId: number) {
  return db.prepare('SELECT * FROM contacts WHERE user_id = ? ORDER BY email').all(userId);
}

export function addContact(userId: number, name: string, email: string) {
  db.prepare('INSERT OR IGNORE INTO contacts (user_id, name, email, created_at) VALUES (?, ?, ?, ?)').run(userId, name, email, Date.now());
}

export function searchUsers(query: string, domain?: string) {
  if (domain) {
    return db.prepare(
      'SELECT id, email, display_name FROM users WHERE (email LIKE ? OR display_name LIKE ?) AND domain = ? AND is_active = 1 LIMIT 10'
    ).all(`%${query}%`, `%${query}%`, domain);
  }
  return db.prepare(
    'SELECT id, email, display_name FROM users WHERE (email LIKE ? OR display_name LIKE ?) AND is_active = 1 LIMIT 10'
  ).all(`%${query}%`, `%${query}%`);
}

export function seedDefaultUsers() {
  const defaults = [
    { email: 'admin@localhost', username: 'admin', displayName: 'Admin' },
  ];
  for (const u of defaults) {
    const domain = u.email.split('@')[1];
    if (!domainExists(domain)) {
      createDomain(domain, true);
    }
    const hash = bcrypt.hashSync('123456', 12);
    const existing = getUserByEmail(u.email);
    if (existing) {
      db.prepare(
        "UPDATE users SET password_hash = ?, display_name = ?, is_active = 1 WHERE email = ?"
      ).run(hash, u.displayName, u.email);
      console.log(`  Updated default user: ${u.email} / 123456`);
    } else {
      db.prepare(
        'INSERT INTO users (email, username, domain, password_hash, display_name, is_active, created_at) ' +
        'VALUES (?, ?, ?, ?, ?, 1, ?)'
      ).run(u.email, u.username, domain, hash, u.displayName, Date.now());
      console.log(`  Created default user: ${u.email} / 123456`);
    }
  }
}

import 'dotenv/config';
import { existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import app from './app.js';
import { seedDefaultUsers } from './db/database.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbDir = join(__dirname, '../data');
if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
  console.log('Created data directory:', dbDir);
}

const PORT = parseInt(process.env.PORT || '3000');
const DEFAULT_DOMAIN = process.env.DEFAULT_DOMAIN || 'localhost';

// Seed default users on startup
seedDefaultUsers();

app.listen(PORT, () => {
  console.log(`============================================`);
  console.log(`  Email Server started`);
  console.log(`============================================`);
  console.log(`  REST API:   http://localhost:${PORT}/api`);
  console.log(`  Domain:     ${DEFAULT_DOMAIN}`);
  console.log(`  SMTP:       port ${process.env.SMTP_PORT || 587}`);
  console.log(`  IMAP:       port ${process.env.IMAP_PORT || 143}`);
  console.log(`  DB:         ${join(dbDir, 'mailserver.db')}`);
  console.log(`============================================`);
});

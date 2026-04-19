/**
 * Create a default email user directly in the SQLite database.
 * Run: node create_user.js
 */
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');

const DB_PATH = path.join(__dirname, 'server', 'data', 'mailserver.db');
const EMAIL = 'admin@localhost';
const USERNAME = 'admin';
const DOMAIN = 'localhost';
const PASSWORD = '123456';
const DISPLAY_NAME = 'Admin';
const HASH_ROUNDS = 12;

async function main() {
  const db = Database(DB_PATH);

  // Insert domain if not exists
  const existingDomain = db.prepare('SELECT 1 FROM domains WHERE domain = ?').get(DOMAIN);
  if (!existingDomain) {
    db.prepare(
      'INSERT INTO domains (domain, is_verified, is_active, created_at) VALUES (?, 1, 1, ?)'
    ).run(DOMAIN, Date.now());
    console.log(`Created domain: ${DOMAIN}`);
  } else {
    console.log(`Domain already exists: ${DOMAIN}`);
  }

  // Check if user already exists
  const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(EMAIL);
  if (existingUser) {
    console.log(`User already exists: ${EMAIL}`);
    console.log('  (if you need to reset the password, delete the user first)');
  } else {
    const pwHash = await bcrypt.hash(PASSWORD, HASH_ROUNDS);
    db.prepare(
      'INSERT INTO users (email, username, domain, password_hash, display_name, is_active, created_at) ' +
      'VALUES (?, ?, ?, ?, ?, 1, ?)'
    ).run(EMAIL, USERNAME, DOMAIN, pwHash, DISPLAY_NAME, Date.now());
    console.log(`Created user: ${EMAIL} / ${PASSWORD}`);
  }

  db.close();
  console.log('Done.');
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});

import { db } from '../db/client.js';
import { initDb } from '../db/init.js';
import { env } from '../config/env.js';
import { hashPassword } from '../utils/password.js';

async function main() {
  initDb();

  const exists = db.prepare('SELECT id FROM admins WHERE username = ?').get(env.ADMIN_USERNAME);
  if (exists) {
    console.log(`Admin ${env.ADMIN_USERNAME} already exists`);
    return;
  }

  const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
  db.prepare(
    `INSERT INTO admins (username, password_hash, nickname, created_at, updated_at)
     VALUES (?, ?, ?, datetime('now'), datetime('now'))`
  ).run(env.ADMIN_USERNAME, passwordHash, 'Administrator');

  console.log(`Seeded admin: ${env.ADMIN_USERNAME}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

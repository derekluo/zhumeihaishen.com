import bcrypt from 'bcryptjs';

export async function hashPassword(raw) {
  return bcrypt.hash(raw, 10);
}

export async function verifyPassword(raw, hash) {
  return bcrypt.compare(raw, hash);
}

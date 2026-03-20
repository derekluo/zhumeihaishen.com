import { Router } from 'express';
import { db } from '../../db/client.js';
import { env } from '../../config/env.js';
import { ERROR_CODES } from '../../config/constants.js';
import { requireAdmin } from '../../middlewares/auth.js';
import { loginLimiter } from '../../middlewares/rateLimit.js';
import { validate } from '../../middlewares/validate.js';
import { signAdminToken } from '../../utils/jwt.js';
import { verifyPassword } from '../../utils/password.js';
import { ok, fail } from '../../utils/response.js';
import { loginSchema } from './admin.schemas.js';

export const adminRouter = Router();

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
    domain: env.COOKIE_DOMAIN || undefined,
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

adminRouter.post('/login', loginLimiter, validate(loginSchema), async (req, res) => {
  const { username, password } = req.body;
  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
  if (!admin) {
    return fail(res, ERROR_CODES.AUTH_INVALID, 'Username or password is incorrect', 401);
  }

  const matched = await verifyPassword(password, admin.password_hash);
  if (!matched) {
    return fail(res, ERROR_CODES.AUTH_INVALID, 'Username or password is incorrect', 401);
  }

  const token = signAdminToken({ adminId: admin.id, username: admin.username });
  if (env.ENABLE_AUTH_COOKIE) {
    res.cookie(env.COOKIE_NAME, token, cookieOptions());
  }

  return ok(res, {
    accessToken: token,
    tokenType: 'Bearer',
    expiresIn: env.JWT_EXPIRES_IN,
    admin: {
      id: admin.id,
      username: admin.username,
      nickname: admin.nickname || ''
    }
  });
});

adminRouter.post('/logout', (req, res) => {
  res.clearCookie(env.COOKIE_NAME, { path: '/', domain: env.COOKIE_DOMAIN || undefined });
  return ok(res, null);
});

adminRouter.get('/me', requireAdmin, (req, res) => {
  const admin = db
    .prepare('SELECT id, username, nickname FROM admins WHERE id = ?')
    .get(req.admin.adminId);

  if (!admin) {
    return fail(res, ERROR_CODES.AUTH_INVALID, 'Admin not found', 401);
  }

  return ok(res, admin);
});

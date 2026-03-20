import { ERROR_CODES } from '../config/constants.js';
import { env } from '../config/env.js';
import { verifyAdminToken } from '../utils/jwt.js';
import { fail } from '../utils/response.js';

export function getTokenFromRequest(req) {
  const authorization = req.headers?.authorization || '';
  if (authorization.toLowerCase().startsWith('bearer ')) {
    const token = authorization.slice(7).trim();
    if (token) return token;
  }

  const cookieToken = req.cookies?.[env.COOKIE_NAME];
  if (cookieToken) return cookieToken;
  return null;
}

export function requireAdmin(req, res, next) {
  const token = getTokenFromRequest(req);
  if (!token) {
    return fail(res, ERROR_CODES.AUTH_REQUIRED, 'Authentication required', 401);
  }

  try {
    const payload = verifyAdminToken(token);
    req.admin = payload;
    return next();
  } catch (_err) {
    return fail(res, ERROR_CODES.AUTH_INVALID, 'Invalid authentication', 401);
  }
}

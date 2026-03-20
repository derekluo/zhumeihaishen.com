import rateLimit from 'express-rate-limit';
import { ERROR_CODES } from '../config/constants.js';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `${req.ip}:${req.body?.username || ''}`,
  handler: (req, res) => {
    return res.status(429).json({
      code: ERROR_CODES.RATE_LIMIT,
      message: 'Too many login attempts, please retry later',
      data: null
    });
  }
});

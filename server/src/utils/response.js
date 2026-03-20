import { ERROR_CODES } from '../config/constants.js';

export function ok(res, data = null, message = 'ok') {
  return res.json({ code: ERROR_CODES.OK, message, data });
}

export function fail(res, code, message, status = 400, data = null) {
  return res.status(status).json({ code, message, data });
}

import { ERROR_CODES } from '../config/constants.js';
import { AppError } from '../utils/errors.js';
import { fail } from '../utils/response.js';

export function notFoundHandler(req, res) {
  return fail(res, ERROR_CODES.NOT_FOUND, 'Not found', 404);
}

export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return fail(res, err.code, err.message, err.status);
  }

  console.error(err);
  return fail(res, ERROR_CODES.SYSTEM_ERROR, 'Internal server error', 500);
}

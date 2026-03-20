import { ZodError } from 'zod';
import { ERROR_CODES } from '../config/constants.js';
import { AppError } from '../utils/errors.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    try {
      req[source] = schema.parse(req[source]);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, err.issues[0]?.message || 'Invalid input');
      }
      throw err;
    }
  };
}

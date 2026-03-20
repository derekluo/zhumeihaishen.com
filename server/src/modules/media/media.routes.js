import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db/client.js';
import { ERROR_CODES } from '../../config/constants.js';
import { validate } from '../../middlewares/validate.js';
import { AppError } from '../../utils/errors.js';
import { ok } from '../../utils/response.js';
import { createMediaSchema, listMediaQuerySchema } from './media.schemas.js';

export const adminMediaRouter = Router();
const idParamSchema = z.object({ id: z.coerce.number().int().min(1) });

adminMediaRouter.get('/', validate(listMediaQuerySchema, 'query'), (req, res) => {
  const { page, pageSize, type, keyword } = req.query;
  const offset = (page - 1) * pageSize;

  const where = [];
  const params = [];

  if (type) {
    where.push('type = ?');
    params.push(type);
  }
  if (keyword) {
    where.push('(origin_filename LIKE ? OR key LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = db.prepare(`SELECT COUNT(*) as count FROM media_assets ${whereSql}`).get(...params).count;
  const list = db
    .prepare(`SELECT * FROM media_assets ${whereSql} ORDER BY datetime(created_at) DESC, id DESC LIMIT ? OFFSET ?`)
    .all(...params, pageSize, offset);

  return ok(res, { list, total, page, pageSize });
});

adminMediaRouter.post('/', validate(createMediaSchema), (req, res) => {
  const payload = req.body;

  const exists = db.prepare('SELECT id FROM media_assets WHERE key = ?').get(payload.key);
  if (exists) {
    throw new AppError(409, ERROR_CODES.CONFLICT, 'Media key already exists');
  }

  const result = db
    .prepare(`
      INSERT INTO media_assets (type, origin_filename, mime, size, key, url, width, height, duration, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `)
    .run(
      payload.type,
      payload.origin_filename,
      payload.mime || null,
      payload.size || 0,
      payload.key,
      payload.url,
      payload.width || null,
      payload.height || null,
      payload.duration || null,
      payload.status
    );

  const created = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(result.lastInsertRowid);
  return ok(res, created);
});

adminMediaRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  const { id } = req.params;
  const result = db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
  if (!result.changes) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Media not found');
  }
  return ok(res, null);
});

import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db/client.js';
import { ERROR_CODES, STATUS } from '../../config/constants.js';
import { validate } from '../../middlewares/validate.js';
import { AppError } from '../../utils/errors.js';
import { sanitizeRichHtml } from '../../utils/markdown.js';
import { ok } from '../../utils/response.js';
import { toSlug } from '../../utils/slug.js';
import { nowSql, toSqlDateTime } from '../../utils/time.js';
import { listVideoQuerySchema, saveVideoSchema } from './video.schemas.js';

export const adminVideoRouter = Router();
const idParamSchema = z.object({ id: z.coerce.number().int().min(1) });

function ensureUniqueSlug(slug, excludeId = null) {
  const row = excludeId
    ? db.prepare('SELECT id FROM videos WHERE slug = ? AND id != ?').get(slug, excludeId)
    : db.prepare('SELECT id FROM videos WHERE slug = ?').get(slug);
  if (row) {
    throw new AppError(409, ERROR_CODES.CONFLICT, 'Slug already exists');
  }
}

function validateVideoSource(payload) {
  if (!payload.video_media_id && !payload.video_url) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Either video_media_id or video_url is required');
  }
}

adminVideoRouter.get('/', validate(listVideoQuerySchema, 'query'), (req, res) => {
  const { page, pageSize, keyword, status } = req.query;
  const offset = (page - 1) * pageSize;

  const where = [];
  const params = [];

  if (keyword) {
    where.push('(v.title LIKE ? OR v.slug LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`);
  }
  if (status) {
    where.push('v.status = ?');
    params.push(status);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = db.prepare(`SELECT COUNT(*) as count FROM videos v ${whereSql}`).get(...params).count;
  const list = db
    .prepare(`
      SELECT v.*, vm.url as video_media_url, cm.url as cover_media_url
      FROM videos v
      LEFT JOIN media_assets vm ON vm.id = v.video_media_id
      LEFT JOIN media_assets cm ON cm.id = v.cover_media_id
      ${whereSql}
      ORDER BY v.id DESC
      LIMIT ? OFFSET ?
    `)
    .all(...params, pageSize, offset)
    .map((row) => ({
      ...row,
      video_url: row.video_media_url || row.video_url || null,
      cover_url: row.cover_media_url || row.cover_url || null
    }));

  return ok(res, { list, total, page, pageSize });
});

adminVideoRouter.get('/:id', validate(idParamSchema, 'params'), (req, res) => {
  const { id } = req.params;
  const item = db
    .prepare(`
      SELECT v.*, vm.url as video_media_url, cm.url as cover_media_url
      FROM videos v
      LEFT JOIN media_assets vm ON vm.id = v.video_media_id
      LEFT JOIN media_assets cm ON cm.id = v.cover_media_id
      WHERE v.id = ?
    `)
    .get(id);
  if (!item) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Video not found');
  }
  return ok(res, {
    ...item,
    video_url: item.video_media_url || item.video_url || null,
    cover_url: item.cover_media_url || item.cover_url || null
  });
});

adminVideoRouter.post('/', validate(saveVideoSchema), (req, res) => {
  const payload = req.body;
  validateVideoSource(payload);

  const slug = toSlug(payload.slug || payload.title);
  ensureUniqueSlug(slug);

  const contentHtml = sanitizeRichHtml(payload.content_html);
  const publishedAt = payload.status === STATUS.PUBLISHED ? toSqlDateTime(payload.published_at) || nowSql() : null;

  const stmt = db.prepare(`
    INSERT INTO videos (title, slug, description, content_html, video_url, video_media_id, cover_url, cover_media_id, duration, tags, status, published_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  const result = stmt.run(
    payload.title,
    slug,
    payload.description || null,
    contentHtml,
    payload.video_url || null,
    payload.video_media_id || null,
    payload.cover_url || null,
    payload.cover_media_id || null,
    payload.duration || 0,
    payload.tags || null,
    payload.status,
    publishedAt
  );

  const created = db.prepare('SELECT * FROM videos WHERE id = ?').get(result.lastInsertRowid);
  return ok(res, created);
});

adminVideoRouter.put('/:id', validate(idParamSchema, 'params'), validate(saveVideoSchema), (req, res) => {
  const { id } = req.params;
  const payload = req.body;
  validateVideoSource(payload);

  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Video not found');
  }

  const slug = toSlug(payload.slug || payload.title);
  ensureUniqueSlug(slug, id);
  const contentHtml = sanitizeRichHtml(payload.content_html);
  const publishedAt = payload.status === STATUS.PUBLISHED ? toSqlDateTime(payload.published_at) || existing.published_at || nowSql() : null;

  db.prepare(`
    UPDATE videos
    SET title=?, slug=?, description=?, content_html=?, video_url=?, video_media_id=?, cover_url=?, cover_media_id=?, duration=?, tags=?, status=?, published_at=?, updated_at=datetime('now')
    WHERE id=?
  `).run(
    payload.title,
    slug,
    payload.description || null,
    contentHtml,
    payload.video_url || null,
    payload.video_media_id || null,
    payload.cover_url || null,
    payload.cover_media_id || null,
    payload.duration || 0,
    payload.tags || null,
    payload.status,
    publishedAt,
    id
  );

  const updated = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  return ok(res, updated);
});

adminVideoRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  const { id } = req.params;
  const result = db.prepare('DELETE FROM videos WHERE id = ?').run(id);
  if (!result.changes) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Video not found');
  }
  return ok(res, null);
});

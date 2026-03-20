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
import { listProductQuerySchema, saveProductSchema } from './product.schemas.js';

export const adminProductRouter = Router();
const idParamSchema = z.object({ id: z.coerce.number().int().min(1) });

function ensureUniqueSlug(slug, excludeId = null) {
  const row = excludeId
    ? db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(slug, excludeId)
    : db.prepare('SELECT id FROM products WHERE slug = ?').get(slug);
  if (row) {
    throw new AppError(409, ERROR_CODES.CONFLICT, 'Slug already exists');
  }
}

function parseGalleryJson(input) {
  if (!input) return [];
  try {
    const parsed = JSON.parse(input);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_err) {
    return [];
  }
}

function getVariants(productId) {
  return db
    .prepare(`
      SELECT id, product_id, name, weight_desc, unit_count, price_label, stock_label, sort_order, status
      FROM product_variants
      WHERE product_id = ?
      ORDER BY sort_order ASC, id ASC
    `)
    .all(productId);
}

function enrichProductRow(row) {
  if (!row) return null;
  return {
    ...row,
    cover_url: row.cover_media_url || row.cover_url || null,
    gallery: parseGalleryJson(row.gallery_json),
    variants: getVariants(row.id)
  };
}

const replaceVariants = db.transaction((productId, variants) => {
  db.prepare('DELETE FROM product_variants WHERE product_id = ?').run(productId);
  const stmt = db.prepare(`
    INSERT INTO product_variants (product_id, name, weight_desc, unit_count, price_label, stock_label, sort_order, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);

  variants.forEach((variant, index) => {
    stmt.run(
      productId,
      variant.name,
      variant.weight_desc || null,
      variant.unit_count || 0,
      variant.price_label || null,
      variant.stock_label || null,
      Number.isFinite(variant.sort_order) ? variant.sort_order : index,
      variant.status || 'active'
    );
  });
});

adminProductRouter.get('/', validate(listProductQuerySchema, 'query'), (req, res) => {
  const { page, pageSize, keyword, status } = req.query;
  const offset = (page - 1) * pageSize;

  const where = [];
  const params = [];
  if (keyword) {
    where.push('(p.title LIKE ? OR p.slug LIKE ? OR p.subtitle LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
  }
  if (status) {
    where.push('p.status = ?');
    params.push(status);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) as count FROM products p ${whereSql}`).get(...params).count;

  const list = db
    .prepare(`
      SELECT p.*, m.url as cover_media_url
      FROM products p
      LEFT JOIN media_assets m ON m.id = p.cover_media_id
      ${whereSql}
      ORDER BY p.id DESC
      LIMIT ? OFFSET ?
    `)
    .all(...params, pageSize, offset)
    .map((row) => enrichProductRow(row));

  return ok(res, { list, total, page, pageSize });
});

adminProductRouter.get('/:id', validate(idParamSchema, 'params'), (req, res) => {
  const item = db
    .prepare(`
      SELECT p.*, m.url as cover_media_url
      FROM products p
      LEFT JOIN media_assets m ON m.id = p.cover_media_id
      WHERE p.id = ?
    `)
    .get(req.params.id);

  if (!item) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Product not found');
  }

  return ok(res, enrichProductRow(item));
});

adminProductRouter.post('/', validate(saveProductSchema), (req, res) => {
  const payload = req.body;
  const slug = toSlug(payload.slug || payload.title);
  ensureUniqueSlug(slug);

  const contentHtml = sanitizeRichHtml(payload.content_html);
  const faqHtml = sanitizeRichHtml(payload.faq_html || '');
  const publishedAt = payload.status === STATUS.PUBLISHED ? toSqlDateTime(payload.published_at) || nowSql() : null;

  const result = db
    .prepare(`
      INSERT INTO products (
        title, slug, subtitle, summary, content_html, origin, process, quality_spec, cooking_tips, faq_html,
        cover_url, cover_media_id, gallery_json, tags, featured, sort_order, status, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `)
    .run(
      payload.title,
      slug,
      payload.subtitle || null,
      payload.summary || null,
      contentHtml,
      payload.origin || null,
      payload.process || null,
      payload.quality_spec || null,
      payload.cooking_tips || null,
      faqHtml || null,
      payload.cover_url || null,
      payload.cover_media_id || null,
      payload.gallery_json || null,
      payload.tags || null,
      payload.featured || 0,
      payload.sort_order || 0,
      payload.status,
      publishedAt
    );

  replaceVariants(result.lastInsertRowid, payload.variants || []);
  const created = db
    .prepare(`
      SELECT p.*, m.url as cover_media_url
      FROM products p
      LEFT JOIN media_assets m ON m.id = p.cover_media_id
      WHERE p.id = ?
    `)
    .get(result.lastInsertRowid);

  return ok(res, enrichProductRow(created));
});

adminProductRouter.put('/:id', validate(idParamSchema, 'params'), validate(saveProductSchema), (req, res) => {
  const { id } = req.params;
  const payload = req.body;
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Product not found');
  }

  const slug = toSlug(payload.slug || payload.title);
  ensureUniqueSlug(slug, id);

  const contentHtml = sanitizeRichHtml(payload.content_html);
  const faqHtml = sanitizeRichHtml(payload.faq_html || '');
  const publishedAt = payload.status === STATUS.PUBLISHED ? toSqlDateTime(payload.published_at) || existing.published_at || nowSql() : null;

  db.prepare(`
    UPDATE products
    SET title=?, slug=?, subtitle=?, summary=?, content_html=?, origin=?, process=?, quality_spec=?, cooking_tips=?, faq_html=?,
        cover_url=?, cover_media_id=?, gallery_json=?, tags=?, featured=?, sort_order=?, status=?, published_at=?, updated_at=datetime('now')
    WHERE id=?
  `).run(
    payload.title,
    slug,
    payload.subtitle || null,
    payload.summary || null,
    contentHtml,
    payload.origin || null,
    payload.process || null,
    payload.quality_spec || null,
    payload.cooking_tips || null,
    faqHtml || null,
    payload.cover_url || null,
    payload.cover_media_id || null,
    payload.gallery_json || null,
    payload.tags || null,
    payload.featured || 0,
    payload.sort_order || 0,
    payload.status,
    publishedAt,
    id
  );

  replaceVariants(id, payload.variants || []);
  const updated = db
    .prepare(`
      SELECT p.*, m.url as cover_media_url
      FROM products p
      LEFT JOIN media_assets m ON m.id = p.cover_media_id
      WHERE p.id = ?
    `)
    .get(id);

  return ok(res, enrichProductRow(updated));
});

adminProductRouter.delete('/:id', validate(idParamSchema, 'params'), (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM product_variants WHERE product_id = ?').run(id);
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  if (!result.changes) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Product not found');
  }
  return ok(res, null);
});

import { Router } from 'express';
import { z } from 'zod';
import { db } from '../../db/client.js';
import { ERROR_CODES } from '../../config/constants.js';
import { validate } from '../../middlewares/validate.js';
import { AppError } from '../../utils/errors.js';
import { ok } from '../../utils/response.js';
import { createInquirySchema, listInquiryQuerySchema, updateInquirySchema } from './inquiry.schemas.js';

export const publicInquiryRouter = Router();
export const adminInquiryRouter = Router();
const idParamSchema = z.object({ id: z.coerce.number().int().min(1) });

publicInquiryRouter.post('/inquiries', validate(createInquirySchema), (req, res) => {
  const payload = req.body;

  const result = db
    .prepare(`
      INSERT INTO inquiries (
        product_id, variant_id, customer_name, phone, wechat, company, quantity_note, message, contact_by,
        status, admin_note, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', NULL, datetime('now'), datetime('now'))
    `)
    .run(
      payload.product_id || null,
      payload.variant_id || null,
      payload.customer_name,
      payload.phone,
      payload.wechat || null,
      payload.company || null,
      payload.quantity_note || null,
      payload.message || null,
      payload.contact_by || 'phone'
    );

  const created = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(result.lastInsertRowid);
  return ok(res, created, 'submitted');
});

adminInquiryRouter.get('/', validate(listInquiryQuerySchema, 'query'), (req, res) => {
  const { page, pageSize, keyword, status } = req.query;
  const offset = (page - 1) * pageSize;

  const where = [];
  const params = [];

  if (keyword) {
    where.push('(i.customer_name LIKE ? OR i.phone LIKE ? OR i.wechat LIKE ? OR p.title LIKE ?)');
    params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
  }
  if (status) {
    where.push('i.status = ?');
    params.push(status);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db
    .prepare(`SELECT COUNT(*) as count FROM inquiries i LEFT JOIN products p ON p.id = i.product_id ${whereSql}`)
    .get(...params).count;

  const list = db
    .prepare(`
      SELECT i.*, p.title AS product_title, pv.name AS variant_name
      FROM inquiries i
      LEFT JOIN products p ON p.id = i.product_id
      LEFT JOIN product_variants pv ON pv.id = i.variant_id
      ${whereSql}
      ORDER BY i.id DESC
      LIMIT ? OFFSET ?
    `)
    .all(...params, pageSize, offset);

  return ok(res, { list, total, page, pageSize });
});

adminInquiryRouter.get('/:id', validate(idParamSchema, 'params'), (req, res) => {
  const item = db
    .prepare(`
      SELECT i.*, p.title AS product_title, pv.name AS variant_name
      FROM inquiries i
      LEFT JOIN products p ON p.id = i.product_id
      LEFT JOIN product_variants pv ON pv.id = i.variant_id
      WHERE i.id = ?
    `)
    .get(req.params.id);

  if (!item) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Inquiry not found');
  }

  return ok(res, item);
});

adminInquiryRouter.put('/:id', validate(idParamSchema, 'params'), validate(updateInquirySchema), (req, res) => {
  const { id } = req.params;
  const payload = req.body;

  const existing = db.prepare('SELECT id FROM inquiries WHERE id = ?').get(id);
  if (!existing) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Inquiry not found');
  }

  db.prepare(`
    UPDATE inquiries
    SET status = ?, admin_note = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(payload.status, payload.admin_note || null, id);

  const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  return ok(res, updated);
});

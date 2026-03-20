import { z } from 'zod';

export const createInquirySchema = z.object({
  product_id: z.coerce.number().int().min(1).optional().nullable(),
  variant_id: z.coerce.number().int().min(1).optional().nullable(),
  customer_name: z.string().min(1).max(80),
  phone: z.string().min(6).max(40),
  wechat: z.string().max(80).optional().nullable(),
  company: z.string().max(120).optional().nullable(),
  quantity_note: z.string().max(120).optional().nullable(),
  message: z.string().max(2000).optional().nullable(),
  contact_by: z.enum(['phone', 'wechat', 'either']).default('phone')
});

export const listInquiryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  keyword: z.string().optional().default(''),
  status: z.enum(['new', 'contacted', 'closed']).optional().nullable()
});

export const updateInquirySchema = z.object({
  status: z.enum(['new', 'contacted', 'closed']),
  admin_note: z.string().max(2000).optional().nullable()
});

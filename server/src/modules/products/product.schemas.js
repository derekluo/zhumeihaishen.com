import { z } from 'zod';

const nullableInt = z.union([z.coerce.number().int().min(1), z.null()]).optional();

export const productVariantSchema = z.object({
  id: z.coerce.number().int().min(1).optional().nullable(),
  name: z.string().min(1).max(120),
  weight_desc: z.string().max(120).optional().nullable(),
  unit_count: z.coerce.number().int().min(0).default(0),
  price_label: z.string().max(120).optional().nullable(),
  stock_label: z.string().max(120).optional().nullable(),
  sort_order: z.coerce.number().int().min(0).default(0),
  status: z.enum(['active', 'inactive']).default('active')
});

export const listProductQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional().default(''),
  status: z.enum(['draft', 'published']).optional().nullable()
});

export const saveProductSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(220).optional().nullable(),
  subtitle: z.string().max(220).optional().nullable(),
  summary: z.string().max(3000).optional().nullable(),
  content_html: z.string().min(1),
  origin: z.string().max(300).optional().nullable(),
  process: z.string().max(300).optional().nullable(),
  quality_spec: z.string().max(300).optional().nullable(),
  cooking_tips: z.string().max(2000).optional().nullable(),
  faq_html: z.string().max(20000).optional().nullable(),
  cover_url: z.string().url().optional().nullable(),
  cover_media_id: nullableInt,
  gallery_json: z.string().max(20000).optional().nullable(),
  tags: z.string().max(255).optional().nullable(),
  featured: z.coerce.number().int().min(0).max(1).default(0),
  sort_order: z.coerce.number().int().min(0).default(0),
  status: z.enum(['draft', 'published']).default('draft'),
  published_at: z.string().optional().nullable(),
  variants: z.array(productVariantSchema).default([])
});

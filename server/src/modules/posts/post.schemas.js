import { z } from 'zod';

export const listPostQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional().default(''),
  status: z.enum(['draft', 'published']).optional().nullable()
});

export const savePostSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(220).optional().nullable(),
  summary: z.string().max(3000).optional().nullable(),
  excerpt: z.string().max(500).optional().nullable(),
  content_html: z.string().min(1),
  cover_url: z.string().url().optional().nullable(),
  cover_media_id: z.coerce.number().int().min(1).optional().nullable(),
  tags: z.string().max(255).optional().nullable(),
  status: z.enum(['draft', 'published']).default('draft'),
  published_at: z.string().optional().nullable()
});

import { z } from 'zod';

export const listVideoQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  keyword: z.string().optional().default(''),
  status: z.enum(['draft', 'published']).optional().nullable()
});

export const saveVideoSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(220).optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  content_html: z.string().min(1),
  video_url: z.string().url().optional().nullable(),
  video_media_id: z.coerce.number().int().min(1).optional().nullable(),
  cover_url: z.string().url().optional().nullable(),
  cover_media_id: z.coerce.number().int().min(1).optional().nullable(),
  duration: z.coerce.number().int().min(0).optional().default(0),
  tags: z.string().max(255).optional().nullable(),
  status: z.enum(['draft', 'published']).default('draft'),
  published_at: z.string().optional().nullable()
});

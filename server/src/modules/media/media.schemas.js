import { z } from 'zod';

export const listMediaQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  type: z.enum(['image', 'video']).optional().nullable(),
  keyword: z.string().optional().default('')
});

export const createMediaSchema = z.object({
  type: z.enum(['image', 'video']),
  origin_filename: z.string().min(1).max(255),
  mime: z.string().max(100).optional().nullable(),
  size: z.coerce.number().int().min(0).optional().default(0),
  key: z.string().min(1).max(500),
  url: z.string().url(),
  width: z.coerce.number().int().min(0).optional().nullable(),
  height: z.coerce.number().int().min(0).optional().nullable(),
  duration: z.coerce.number().int().min(0).optional().nullable(),
  status: z.enum(['active', 'archived']).optional().default('active')
});

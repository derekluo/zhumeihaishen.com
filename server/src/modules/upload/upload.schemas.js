import { z } from 'zod';

export const uploadTokenQuerySchema = z
  .object({
    scene: z.enum(['video', 'cover', 'post', 'media']),
    type: z.enum(['image', 'video']).optional().nullable(),
    ext: z.string().min(1).max(10)
  })
  .superRefine((value, ctx) => {
    if (value.scene === 'media' && !value.type) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'type is required when scene=media' });
    }
  });

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { initDb } from './db/init.js';
import { requireAdmin } from './middlewares/auth.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { adminMediaRouter } from './modules/media/media.routes.js';
import { adminPostRouter } from './modules/posts/post.routes.js';
import { publicRouter } from './modules/public/public.routes.js';
import { uploadRouter } from './modules/upload/upload.routes.js';
import { adminVideoRouter } from './modules/videos/video.routes.js';
import { ok } from './utils/response.js';

function corsOptions() {
  const allowed = env.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean);
  return {
    origin(origin, callback) {
      if (!origin || allowed.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS not allowed'));
    },
    credentials: true
  };
}

export function createApp() {
  initDb();

  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors(corsOptions()));
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  app.get('/health', (req, res) => ok(res, { status: 'ok' }));

  app.use('/api/admin', adminRouter);
  app.use('/api/admin/posts', requireAdmin, adminPostRouter);
  app.use('/api/admin/videos', requireAdmin, adminVideoRouter);
  app.use('/api/admin/media', requireAdmin, adminMediaRouter);
  app.use('/api/upload-token', requireAdmin, uploadRouter);

  app.use('/api', publicRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

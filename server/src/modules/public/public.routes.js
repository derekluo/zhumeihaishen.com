import { Router } from 'express';
import { db } from '../../db/client.js';
import { ERROR_CODES, STATUS } from '../../config/constants.js';
import { fail, ok } from '../../utils/response.js';

export const publicRouter = Router();

publicRouter.get('/videos', (req, res) => {
  const list = db
    .prepare(`
      SELECT v.id, v.title, v.slug, v.description, v.content_html, v.duration, v.tags, v.published_at,
             COALESCE(vm.url, v.video_url) as video_url,
             COALESCE(cm.url, v.cover_url) as cover_url
      FROM videos v
      LEFT JOIN media_assets vm ON vm.id = v.video_media_id
      LEFT JOIN media_assets cm ON cm.id = v.cover_media_id
      WHERE v.status = ? AND v.published_at IS NOT NULL AND datetime(v.published_at) <= datetime('now')
      ORDER BY datetime(v.published_at) DESC, v.id DESC
    `)
    .all(STATUS.PUBLISHED);

  return ok(res, { list });
});

publicRouter.get('/videos/:slug', (req, res) => {
  const item = db
    .prepare(`
      SELECT v.id, v.title, v.slug, v.description, v.content_html, v.duration, v.tags, v.published_at,
             COALESCE(vm.url, v.video_url) as video_url,
             COALESCE(cm.url, v.cover_url) as cover_url
      FROM videos v
      LEFT JOIN media_assets vm ON vm.id = v.video_media_id
      LEFT JOIN media_assets cm ON cm.id = v.cover_media_id
      WHERE v.status = ? AND v.slug = ? AND v.published_at IS NOT NULL AND datetime(v.published_at) <= datetime('now')
    `)
    .get(STATUS.PUBLISHED, req.params.slug);

  if (!item) {
    return fail(res, ERROR_CODES.NOT_FOUND, 'Video not found', 404);
  }

  return ok(res, item);
});

publicRouter.get('/posts', (req, res) => {
  const list = db
    .prepare(`
      SELECT p.id, p.title, p.slug, p.summary, p.excerpt, p.tags, p.published_at,
             COALESCE(cm.url, p.cover_url) as cover_url
      FROM posts p
      LEFT JOIN media_assets cm ON cm.id = p.cover_media_id
      WHERE p.status = ? AND p.published_at IS NOT NULL AND datetime(p.published_at) <= datetime('now')
      ORDER BY datetime(p.published_at) DESC, p.id DESC
    `)
    .all(STATUS.PUBLISHED);

  return ok(res, { list });
});

publicRouter.get('/posts/:slug', (req, res) => {
  const item = db
    .prepare(`
      SELECT p.id, p.title, p.slug, p.summary, p.excerpt, p.content_html, p.tags, p.published_at,
             COALESCE(cm.url, p.cover_url) as cover_url
      FROM posts p
      LEFT JOIN media_assets cm ON cm.id = p.cover_media_id
      WHERE p.status = ? AND p.slug = ? AND p.published_at IS NOT NULL AND datetime(p.published_at) <= datetime('now')
    `)
    .get(STATUS.PUBLISHED, req.params.slug);

  if (!item) {
    return fail(res, ERROR_CODES.NOT_FOUND, 'Post not found', 404);
  }

  return ok(res, item);
});

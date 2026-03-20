import fs from 'fs';
import path from 'path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

let requireAdmin;
let signAdminToken;
let getTokenFromRequest;
let db;
let initDb;
let env;

function mockRes() {
  const res = {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.payload = body;
      return this;
    }
  };
  return res;
}

beforeAll(async () => {
  const dbFile = path.join('/tmp', `qiniu-site-test-${Date.now()}.db`);
  if (fs.existsSync(dbFile)) {
    fs.unlinkSync(dbFile);
  }

  process.env.NODE_ENV = 'test';
  process.env.DB_FILE = dbFile;
  process.env.JWT_SECRET = 'test-secret';
  process.env.QINIU_ACCESS_KEY = 'ak';
  process.env.QINIU_SECRET_KEY = 'sk';
  process.env.QINIU_BUCKET = 'media-bucket';
  process.env.QINIU_DOMAIN = 'https://media.example.com';

  vi.resetModules();

  ({ requireAdmin, getTokenFromRequest } = await import('../src/middlewares/auth.js'));
  ({ signAdminToken } = await import('../src/utils/jwt.js'));
  ({ db } = await import('../src/db/client.js'));
  ({ initDb } = await import('../src/db/init.js'));
  ({ env } = await import('../src/config/env.js'));

  initDb();
});

describe('auth middleware', () => {
  it('extracts bearer token first', () => {
    const req = {
      headers: { authorization: 'Bearer token-a' },
      cookies: { [env.COOKIE_NAME]: 'token-b' }
    };
    expect(getTokenFromRequest(req)).toBe('token-a');
  });

  it('rejects when token is missing', () => {
    const req = { headers: {}, cookies: {} };
    const res = mockRes();
    const next = vi.fn();

    requireAdmin(req, res, next);

    expect(res.statusCode).toBe(401);
    expect(res.payload.code).toBe(1001);
    expect(next).not.toHaveBeenCalled();
  });

  it('passes with valid bearer token', () => {
    const token = signAdminToken({ adminId: 1, username: 'admin' });
    const req = { headers: { authorization: `Bearer ${token}` }, cookies: {} };
    const res = mockRes();
    const next = vi.fn();

    requireAdmin(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.admin.username).toBe('admin');
  });
});

describe('publish filter query', () => {
  it('returns only published and effective items', () => {
    db.prepare('DELETE FROM videos').run();

    db.prepare(
      `INSERT INTO videos (title, slug, description, video_url, status, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    ).run('Published', 'published-video', 'ok', 'https://media.example.com/1.mp4', 'published', '2026-01-01 00:00:00');

    db.prepare(
      `INSERT INTO videos (title, slug, description, video_url, status, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    ).run('Draft', 'draft-video', 'draft', 'https://media.example.com/2.mp4', 'draft', null);

    db.prepare(
      `INSERT INTO videos (title, slug, description, video_url, status, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    ).run('Future', 'future-video', 'future', 'https://media.example.com/3.mp4', 'published', '2999-01-01 00:00:00');

    const rows = db
      .prepare(
        `SELECT id, slug FROM videos
         WHERE status = 'published' AND published_at IS NOT NULL AND datetime(published_at) <= datetime('now')
         ORDER BY datetime(published_at) DESC, id DESC`
      )
      .all();

    expect(rows.length).toBe(1);
    expect(rows[0].slug).toBe('published-video');
  });
});

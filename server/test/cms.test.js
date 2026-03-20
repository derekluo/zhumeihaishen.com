import fs from 'fs';
import path from 'path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

let db;
let initDb;
let sanitizeRichHtml;
let uploadTokenQuerySchema;

beforeAll(async () => {
  const dbFile = path.join('/tmp', `qiniu-site-cms-test-${Date.now()}.db`);
  if (fs.existsSync(dbFile)) {
    fs.unlinkSync(dbFile);
  }

  process.env.NODE_ENV = 'test';
  process.env.DB_FILE = dbFile;

  vi.resetModules();

  ({ db } = await import('../src/db/client.js'));
  ({ initDb } = await import('../src/db/init.js'));
  ({ sanitizeRichHtml } = await import('../src/utils/markdown.js'));
  ({ uploadTokenQuerySchema } = await import('../src/modules/upload/upload.schemas.js'));

  initDb();
});

describe('cms schema & html sanitize', () => {
  it('creates media_assets table', () => {
    const table = db
      .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='media_assets'`)
      .get();
    expect(table?.name).toBe('media_assets');
  });

  it('creates products and inquiries tables', () => {
    const products = db.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='products'`).get();
    const variants = db.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='product_variants'`).get();
    const inquiries = db.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='inquiries'`).get();

    expect(products?.name).toBe('products');
    expect(variants?.name).toBe('product_variants');
    expect(inquiries?.name).toBe('inquiries');
  });

  it('sanitizes dangerous html and keeps media tags', () => {
    const html = sanitizeRichHtml(
      '<p>ok</p><script>alert(1)</script><img src="https://a.com/1.jpg" /><video src="https://a.com/1.mp4" controls></video>'
    );

    expect(html.includes('<script>')).toBe(false);
    expect(html.includes('<img')).toBe(true);
    expect(html.includes('<video')).toBe(true);
  });

  it('requires type when scene=media for upload token', () => {
    const parsed = uploadTokenQuerySchema.safeParse({ scene: 'media', ext: 'png' });
    expect(parsed.success).toBe(false);
  });

  it('accepts scene=media with type', () => {
    const parsed = uploadTokenQuerySchema.safeParse({ scene: 'media', type: 'image', ext: 'png' });
    expect(parsed.success).toBe(true);
  });
});

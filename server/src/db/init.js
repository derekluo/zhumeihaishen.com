import { db } from './client.js';

function hasColumn(table, column) {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all();
  return rows.some((row) => row.name === column);
}

function addColumnIfMissing(table, columnDef) {
  const column = columnDef.split(/\s+/)[0];
  if (!hasColumn(table, column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`);
  }
}

export function initDb() {
  db.exec(`
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  nickname TEXT,
  created_at DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT,
  excerpt TEXT,
  content_html TEXT NOT NULL DEFAULT '',
  cover_url TEXT,
  cover_media_id INTEGER,
  tags TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  published_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  content_html TEXT NOT NULL DEFAULT '',
  video_url TEXT,
  video_media_id INTEGER,
  cover_url TEXT,
  cover_media_id INTEGER,
  duration INTEGER DEFAULT 0,
  tags TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  published_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media_assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  origin_filename TEXT NOT NULL,
  mime TEXT,
  size INTEGER DEFAULT 0,
  key TEXT NOT NULL UNIQUE,
  url TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  duration INTEGER,
  status TEXT NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  subtitle TEXT,
  summary TEXT,
  content_html TEXT NOT NULL DEFAULT '',
  origin TEXT,
  process TEXT,
  quality_spec TEXT,
  cooking_tips TEXT,
  faq_html TEXT,
  cover_url TEXT,
  cover_media_id INTEGER,
  gallery_json TEXT,
  tags TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  published_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS product_variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  weight_desc TEXT,
  unit_count INTEGER DEFAULT 0,
  price_label TEXT,
  stock_label TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER,
  variant_id INTEGER,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  wechat TEXT,
  company TEXT,
  quantity_note TEXT,
  message TEXT,
  contact_by TEXT NOT NULL DEFAULT 'phone',
  status TEXT NOT NULL DEFAULT 'new',
  admin_note TEXT,
  created_at DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_posts_status_published_at ON posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_videos_status_published_at ON videos(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_assets_type_created_at ON media_assets(type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_status_published_at ON products(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants(product_id, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_inquiries_status_created_at ON inquiries(status, created_at DESC);
`);

  // legacy migrations
  addColumnIfMissing('posts', 'excerpt TEXT');
  addColumnIfMissing('posts', 'content_html TEXT');
  addColumnIfMissing('posts', 'cover_media_id INTEGER');

  addColumnIfMissing('videos', 'content_html TEXT');
  addColumnIfMissing('videos', 'video_media_id INTEGER');
  addColumnIfMissing('videos', 'cover_media_id INTEGER');

  addColumnIfMissing('products', 'subtitle TEXT');
  addColumnIfMissing('products', 'summary TEXT');
  addColumnIfMissing('products', 'content_html TEXT');
  addColumnIfMissing('products', 'origin TEXT');
  addColumnIfMissing('products', 'process TEXT');
  addColumnIfMissing('products', 'quality_spec TEXT');
  addColumnIfMissing('products', 'cooking_tips TEXT');
  addColumnIfMissing('products', 'faq_html TEXT');
  addColumnIfMissing('products', 'cover_url TEXT');
  addColumnIfMissing('products', 'cover_media_id INTEGER');
  addColumnIfMissing('products', 'gallery_json TEXT');
  addColumnIfMissing('products', 'tags TEXT');
  addColumnIfMissing('products', 'featured INTEGER NOT NULL DEFAULT 0');
  addColumnIfMissing('products', 'sort_order INTEGER NOT NULL DEFAULT 0');
  addColumnIfMissing('products', 'status TEXT NOT NULL DEFAULT \'draft\'');
  addColumnIfMissing('products', 'published_at DATETIME');
  addColumnIfMissing('products', 'updated_at DATETIME NOT NULL DEFAULT (datetime(\'now\'))');

  if (hasColumn('posts', 'content_markdown')) {
    db.exec(`
      UPDATE posts
      SET content_html = CASE
        WHEN (content_html IS NULL OR content_html = '') AND content_markdown IS NOT NULL THEN content_markdown
        ELSE content_html
      END
    `);
  }
}

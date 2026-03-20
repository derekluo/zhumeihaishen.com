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

CREATE INDEX IF NOT EXISTS idx_posts_status_published_at ON posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_videos_status_published_at ON videos(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_assets_type_created_at ON media_assets(type, created_at DESC);
`);

  // legacy migrations
  addColumnIfMissing('posts', 'excerpt TEXT');
  addColumnIfMissing('posts', 'content_html TEXT');
  addColumnIfMissing('posts', 'cover_media_id INTEGER');

  addColumnIfMissing('videos', 'content_html TEXT');
  addColumnIfMissing('videos', 'video_media_id INTEGER');
  addColumnIfMissing('videos', 'cover_media_id INTEGER');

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

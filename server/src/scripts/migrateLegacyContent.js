import { db } from '../db/client.js';
import { initDb } from '../db/init.js';
import { markdownToSafeHtml } from '../utils/markdown.js';

const isDryRun = process.argv.includes('--dry-run');
const shouldApply = process.argv.includes('--apply');

function hasColumn(table, column) {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all();
  return rows.some((row) => row.name === column);
}

function migratePosts() {
  if (!hasColumn('posts', 'content_markdown')) {
    console.log('[posts] skip: content_markdown column not found');
    return { total: 0, migrated: 0 };
  }

  const rows = db
    .prepare(`
      SELECT id, content_markdown, content_html
      FROM posts
      WHERE content_markdown IS NOT NULL
    `)
    .all();

  let migrated = 0;

  const updateStmt = db.prepare(`
    UPDATE posts
    SET content_html = ?, updated_at = datetime('now')
    WHERE id = ?
  `);

  for (const row of rows) {
    const currentHtml = (row.content_html || '').trim();
    if (currentHtml) {
      continue;
    }

    const markdown = (row.content_markdown || '').trim();
    if (!markdown) {
      continue;
    }

    const safeHtml = markdownToSafeHtml(markdown);
    if (!safeHtml.trim()) {
      continue;
    }

    migrated += 1;
    if (shouldApply && !isDryRun) {
      updateStmt.run(safeHtml, row.id);
    }
  }

  return { total: rows.length, migrated };
}

function main() {
  initDb();

  if (!isDryRun && !shouldApply) {
    console.log('No mode selected. Use --dry-run or --apply');
    process.exit(1);
  }

  const postResult = migratePosts();

  console.log('Legacy content migration summary:');
  console.log(`- posts scanned: ${postResult.total}`);
  console.log(`- posts to migrate: ${postResult.migrated}`);
  console.log(`- mode: ${isDryRun ? 'dry-run' : 'apply'}`);

  if (shouldApply && !isDryRun) {
    console.log('Migration applied.');
  }
}

main();

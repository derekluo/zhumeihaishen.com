import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import qiniu from 'qiniu';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../../..');
const distDir = path.resolve(repoRoot, 'frontend/dist');

const accessKey = process.env.QINIU_ACCESS_KEY || '';
const secretKey = process.env.QINIU_SECRET_KEY || '';
const bucket = process.env.QINIU_STATIC_BUCKET || '';
const staticPrefix = (process.env.QINIU_STATIC_PREFIX || '').replace(/^\/+|\/+$/g, '');
const uploadUrl =
  process.env.QINIU_STATIC_UPLOAD_URL ||
  process.env.QINIU_UPLOAD_URL ||
  'https://up.qiniup.com';
const staticDomain = (process.env.QINIU_STATIC_DOMAIN || '').replace(/\/$/, '');
const dryRun = process.argv.includes('--dry-run');

function joinKey(prefix, relPath) {
  const normalized = relPath.split(path.sep).join('/');
  return prefix ? `${prefix}/${normalized}` : normalized;
}

function detectMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.js') return 'application/javascript; charset=utf-8';
  if (ext === '.json') return 'application/json; charset=utf-8';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.ico') return 'image/x-icon';
  if (ext === '.woff') return 'font/woff';
  if (ext === '.woff2') return 'font/woff2';
  if (ext === '.txt') return 'text/plain; charset=utf-8';
  return 'application/octet-stream';
}

async function walkFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(fullPath)));
    } else if (entry.isFile() && entry.name !== '.DS_Store') {
      files.push(fullPath);
    }
  }

  return files;
}

async function uploadOne(mac, filePath) {
  const relPath = path.relative(distDir, filePath);
  const key = joinKey(staticPrefix, relPath);
  const putPolicy = new qiniu.rs.PutPolicy({ scope: `${bucket}:${key}`, expires: 3600 });
  const uploadToken = putPolicy.uploadToken(mac);

  if (dryRun) {
    const target = staticDomain ? `${staticDomain}/${key}` : key;
    console.log(`[dry-run] ${relPath} -> ${target}`);
    return;
  }

  const content = await fs.readFile(filePath);
  const form = new FormData();
  form.append('token', uploadToken);
  form.append('key', key);
  form.append('file', new Blob([content], { type: detectMimeType(filePath) }), path.basename(filePath));

  const res = await fetch(uploadUrl, {
    method: 'POST',
    body: form
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(
      `Upload failed for ${relPath}: ${res.status} ${body}\n` +
        `uploadHost=${uploadUrl} bucket=${bucket} key=${key}`
    );
  }

  const target = staticDomain ? `${staticDomain}/${key}` : key;
  console.log(`[uploaded] ${relPath} -> ${target}`);
}

async function main() {
  try {
    await fs.access(distDir);
  } catch (_err) {
    throw new Error(`frontend dist not found: ${distDir}. Run: npm run build:frontend`);
  }

  if (!dryRun) {
    if (!accessKey || !secretKey || !bucket) {
      throw new Error('Missing Qiniu envs. Required: QINIU_ACCESS_KEY, QINIU_SECRET_KEY, QINIU_STATIC_BUCKET');
    }
    if (bucket.includes('/') || /\s/.test(bucket)) {
      throw new Error(
        `Invalid QINIU_STATIC_BUCKET: "${bucket}". Use bucket name only (e.g. "zhumeihaishen"), not domain/path.`
      );
    }
  }

  const files = await walkFiles(distDir);
  if (!files.length) {
    throw new Error(`No files found in ${distDir}`);
  }

  const mac = new qiniu.auth.digest.Mac(accessKey, secretKey);

  const concurrency = 4;
  for (let i = 0; i < files.length; i += concurrency) {
    const batch = files.slice(i, i + concurrency);
    await Promise.all(batch.map((f) => uploadOne(mac, f)));
  }

  console.log(`Done. ${files.length} files processed.`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});

# Qiniu Video Site

Vue + Express 的低成本视频网站方案：
- 前端（`frontend`）：Vue SPA，部署到七牛 Kodo 静态托管
- 后端（`server`）：Express + SQLite + 七牛上传凭证，部署到 Render

不依赖独立服务器和 Nginx。

## Tech Stack

- Frontend: Vue 3 + Vite + Vue Router
- Backend: Node.js + Express
- Auth: Bearer Token（兼容可选 Cookie）
- DB: SQLite（生产建议 Railway 持久卷）
- Storage/CDN: Qiniu Kodo
- Deploy: Render (API) + Qiniu static hosting (web)

## Project Structure

```text
.
├── frontend/                 # Vue SPA (public + /admin)
├── server/                   # Express API
│   ├── src/modules/admin     # login/me/logout
│   ├── src/modules/videos    # admin video CRUD
│   ├── src/modules/posts     # admin post CRUD
│   ├── src/modules/upload    # qiniu upload-token
│   └── src/modules/public    # public read APIs
├── railway.json              # Railway deploy config
└── README.md
```

## Prerequisites

- Node.js 20+
- npm 10+
- Qiniu account (AK/SK, buckets, domain)
- Render account

## Quick Start

### 1) Install

```bash
npm install
```

### 2) Configure server env

```bash
cp server/.env.example server/.env
```

Edit `server/.env` and fill required values.

### 3) Seed admin user

```bash
npm run seed:admin -w server
```

Default values (if unchanged):
- username: `admin`
- password: `ChangeMe123!`

### 4) Run locally

```bash
npm run dev:server
npm run dev:frontend
```

- API: `http://localhost:3000`
- Frontend: `http://localhost:5173`

## Environment Variables (server/.env)

Core:
- `NODE_ENV`
- `PORT`
- `DB_FILE`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CORS_ORIGIN` (comma-separated whitelist)

Auth compatibility:
- `ENABLE_AUTH_COOKIE=false` (recommended for split-domain deployment)
- `COOKIE_NAME`
- `COOKIE_DOMAIN`

Qiniu media upload (videos/covers/posts):
- `QINIU_ACCESS_KEY`
- `QINIU_SECRET_KEY`
- `QINIU_BUCKET`
- `QINIU_DOMAIN`
- `QINIU_UPLOAD_URL`

Qiniu static site upload (frontend assets):
- `QINIU_STATIC_BUCKET`
- `QINIU_STATIC_PREFIX` (optional)
- `QINIU_STATIC_DOMAIN` (optional)

Frontend env (`frontend/.env`):
- `VITE_API_BASE=https://api.example.com`

## Auth Model

- Login endpoint returns bearer token:

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "accessToken": "...",
    "tokenType": "Bearer",
    "expiresIn": "7d",
    "admin": { "id": 1, "username": "admin", "nickname": "Administrator" }
  }
}
```

- Protected APIs require:

```http
Authorization: Bearer <token>
```

## API Overview

Admin auth:
- `POST /api/admin/login`
- `GET /api/admin/me`
- `POST /api/admin/logout`

Admin videos:
- `GET /api/admin/videos`
- `GET /api/admin/videos/:id`
- `POST /api/admin/videos`
- `PUT /api/admin/videos/:id`
- `DELETE /api/admin/videos/:id`

Admin posts:
- `GET /api/admin/posts`
- `GET /api/admin/posts/:id`
- `POST /api/admin/posts`
- `PUT /api/admin/posts/:id`
- `DELETE /api/admin/posts/:id`

Upload:
- `GET /api/upload-token?scene=video|cover|post&ext=...`

Public:
- `GET /api/videos`
- `GET /api/videos/:slug`
- `GET /api/posts`
- `GET /api/posts/:slug`

## Build & Test

```bash
npm test
npm run build
```

## Deploy

### A) Backend to Render

1. 在 Render 创建 Web Service 并连接仓库
2. Start Command 使用：`npm run start -w server`
3. 在 Render 配置 `server/.env.example` 对应环境变量
4. 使用 Persistent Disk，并设置：
   - `DB_FILE=/var/data/app.db`
5. 在 Render Service 中复制 Deploy Hook URL，配置到 `server/.env`：
   - `RENDER_DEPLOY_HOOK_URL=https://api.render.com/deploy/....`

### B) Frontend to Qiniu Kodo

1. Build frontend:

```bash
npm run build:frontend
```

2. Optional preview upload plan:

```bash
npm run upload:frontend -- --dry-run
```

3. Upload dist to static bucket:

```bash
npm run upload:frontend
```

4. Bind domain for static site (e.g. `www.example.com`)

### C) Domain split

- `www.example.com` -> Qiniu static bucket
- `api.example.com` -> Render API service

### D) One-click Production Deploy

Prerequisites:
- Required envs available in `server/.env`:
  - `QINIU_ACCESS_KEY`
  - `QINIU_SECRET_KEY`
  - `QINIU_STATIC_BUCKET`
  - `RENDER_DEPLOY_HOOK_URL`

Commands:

```bash
# full deploy: test + build + upload frontend + deploy backend
npm run deploy:prod

# dry-run: test + build + preview upload; skip Render deploy
npm run deploy:prod:dry-run
```

Failure behavior:
- Any non-zero step exits immediately.
- Later deploy steps will not continue if an earlier step fails.

Common issues:
- `Missing required env: RENDER_DEPLOY_HOOK_URL` -> fill Render Deploy Hook in `server/.env`.
- `Missing required env` -> complete `server/.env` before deploy.

## Common Commands

```bash
npm run dev:server
npm run dev:frontend
npm run seed:admin -w server
npm run build
npm run migrate:legacy-content -- --dry-run
npm run migrate:legacy-content -- --apply
npm run upload:frontend -- --dry-run
npm run upload:frontend
npm run deploy:prod:dry-run
npm run deploy:prod
```

## Notes

- SQLite is fine for MVP/low traffic. For higher concurrency, migrate to managed PostgreSQL.
- Keep `JWT_SECRET` strong and rotate when needed.
- Use HTTPS in production.

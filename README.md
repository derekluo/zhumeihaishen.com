# Qiniu Video Site

基于 `Vue 3 + Express + SQLite + Qiniu` 的低成本内容站方案。

- 前端（`frontend`）：Vue SPA，部署到七牛 Kodo 静态托管
- 后端（`server`）：Express API，部署到 Railway
- 存储/CDN：七牛（媒体与静态资源）

## Features

- 管理端登录与鉴权（Bearer Token）
- 视频/文章/产品内容管理
- 七牛上传凭证接口（视频、封面、文章资源）
- 公共内容 API（列表、详情）
- 一键发布脚本（测试、构建、上传前端、部署后端）

## Tech Stack

- Frontend: Vue 3 + Vite + Vue Router
- Backend: Node.js + Express
- DB: SQLite（生产建议挂 Railway Volume）
- Storage/CDN: Qiniu Kodo
- Deploy: Railway (API) + Qiniu Static Hosting (Web)

## Project Structure

```text
.
├── frontend/                  # Vue SPA (public + /admin)
├── server/                    # Express API
│   ├── src/modules/admin      # login/me/logout
│   ├── src/modules/videos     # admin video CRUD
│   ├── src/modules/posts      # admin post CRUD
│   ├── src/modules/products   # admin product CRUD
│   ├── src/modules/upload     # qiniu upload-token
│   └── src/modules/public     # public read APIs
├── scripts/
│   └── deploy/prod.sh         # one-click production deploy
├── railway.json               # Railway deploy config
└── README.md
```

## Prerequisites

- Node.js 20+
- npm 10+
- Qiniu 账号（AK/SK、bucket、域名）
- Railway 账号
- Railway CLI（用于一键发布脚本）

## Quick Start

### 1) Install

```bash
npm install
```

### 2) Configure env

```bash
cp server/.env.example server/.env
cp frontend/.env.example frontend/.env
```

填写：

- `server/.env`：后端、鉴权、七牛相关变量
- `frontend/.env`：`VITE_API_BASE`（后端 API 地址）

### 3) Seed admin

```bash
npm run seed:admin -w server
```

默认（未改时）：
- username: `admin`
- password: `ChangeMe123!`

### 4) Run local

```bash
npm run dev:server
npm run dev:frontend
```

- API: `http://localhost:3000`
- Frontend: `http://localhost:5173`

## Environment Variables

### server/.env

核心：
- `NODE_ENV`
- `PORT`
- `DB_FILE`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CORS_ORIGIN`（逗号分隔白名单）

鉴权兼容：
- `ENABLE_AUTH_COOKIE=false`（分域部署建议关闭）
- `COOKIE_NAME`
- `COOKIE_DOMAIN`

七牛（媒体）：
- `QINIU_ACCESS_KEY`
- `QINIU_SECRET_KEY`
- `QINIU_BUCKET`
- `QINIU_DOMAIN`
- `QINIU_UPLOAD_URL`

七牛（前端静态站）：
- `QINIU_STATIC_BUCKET`
- `QINIU_STATIC_PREFIX`（可选）
- `QINIU_STATIC_UPLOAD_URL`（可选，静态桶机房上传域名，如 `https://up-z2.qiniup.com`）
- `QINIU_STATIC_DOMAIN`（可选）

### frontend/.env

- `VITE_API_BASE=https://api.example.com`

## Scripts

根目录常用命令：

```bash
npm run dev:server
npm run dev:frontend
npm run test
npm run build
npm run build:frontend
npm run upload:frontend -- --dry-run
npm run upload:frontend
npm run deploy:prod:dry-run
npm run deploy:prod
```

## Deploy

### A) Backend -> Railway

1. 在 Railway 创建项目并连接仓库
2. 启动命令使用：`npm run start -w server`
3. 在 Railway 中配置 `server/.env.example` 对应环境变量
4. 启用 Volume，并设置：
   - `DB_FILE=/data/app.db`
5. 本地绑定 Railway 项目：

```bash
railway login
railway link
railway service link api
```

### B) Frontend -> Qiniu Kodo

```bash
npm run build:frontend
npm run upload:frontend -- --dry-run
npm run upload:frontend
```

### C) Domain split（推荐）

- `www.example.com` -> 七牛静态站 bucket
- `api.example.com` -> Railway API 服务

### D) One-click Production Deploy

执行脚本：[`scripts/deploy/prod.sh`](/Users/rodin/Workspace/algovate/zhumeihaishen.com/scripts/deploy/prod.sh)

前置条件：
- `server/.env` 已填：
  - `QINIU_ACCESS_KEY`
  - `QINIU_SECRET_KEY`
  - `QINIU_STATIC_BUCKET`
- 已安装并配置 Railway CLI：
  - `railway login`
  - `railway link`

命令：

```bash
# 仅预演：测试 + 构建 + 前端上传预览，不触发 Railway 部署
npm run deploy:prod:dry-run

# 正式发布：测试 + 构建 + 上传前端 + 部署后端到 Railway
npm run deploy:prod
```

失败策略：
- 任一步骤非 0 退出码会立即终止后续步骤。

常见问题：
- `Missing command: railway` -> 安装 Railway CLI 并确认在 PATH 中
- `railway up` 报鉴权/项目未绑定 -> 在仓库根目录执行 `railway login && railway link`
- `railway up` 选到 `server` 并报 404 -> 执行 `railway service link api`，或使用 `railway up --service api --environment production`
- `Missing required env` -> 补齐 `server/.env` 变量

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

Public:
- `GET /api/videos`
- `GET /api/videos/:slug`
- `GET /api/posts`
- `GET /api/posts/:slug`

Upload:
- `GET /api/upload-token?scene=video|cover|post&ext=...`

## Security & Ops Notes

- 生产务必使用强随机 `JWT_SECRET`
- 全站建议 HTTPS
- SQLite 适合 MVP / 低并发；高并发建议迁移 PostgreSQL

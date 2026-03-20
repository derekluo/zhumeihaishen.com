# 七牛云视频网站实现方案（含后台管理）

## 目标

构建一个面向国内访问的轻量视频网站，支持：

* 用户访问首页、文章页、视频页
* 管理员登录后台
* 管理员上传、编辑、删除视频
* 管理员发布、编辑、删除 post
* 视频文件存储在七牛云
* 网站尽量低成本、免费起步

---

# 一、需求范围

## 前台功能

* 首页展示最新视频和最新 post
* 视频列表页
* 视频详情页，可在线播放
* post 列表页
* post 详情页

## 后台功能

### 1. 管理员登录

* 管理员账号密码登录
* 登录后进入后台
* 未登录不能访问后台接口

### 2. 管理员维护视频

* 新增视频
* 上传视频文件到七牛云
* 填写标题、简介、封面、标签、发布日期
* 编辑视频信息
* 删除视频
* 设置是否发布

### 3. 管理员发布维护 post

* 新增 post
* 编辑 post
* 删除 post
* 支持草稿 / 已发布状态
* 支持 Markdown 内容

---

# 二、推荐技术架构

## 总体架构

```text
浏览器
  │
  ├── 前台页面（静态前端）
  │
  ├── 后台管理页面（静态前端）
  │
  └── 调用后端 API
          │
          ├── 管理员登录鉴权
          ├── 视频数据管理
          ├── post 数据管理
          ├── 生成七牛上传凭证
          │
          └── 数据库存储元数据
                  
七牛云 Kodo
  ├── 网站静态资源
  ├── 视频文件
  └── 图片 / 封面
```

---

## 技术选型

| 模块   | 技术                          |
| ---- | --------------------------- |
| 前端   | Vue / React / HTML 均可       |
| 后端   | Node.js + Express           |
| 数据库  | MySQL / PostgreSQL / SQLite |
| 文件存储 | 七牛云 Kodo                    |
| 鉴权   | JWT + HttpOnly Cookie       |
| 编辑器  | Markdown 编辑器                |
| 部署   | Render / Railway / 云服务器     |

---

# 三、系统模块划分

## 1. 前台站点

建议页面：

```text
/
 /videos
 /videos/:slug
 /posts
 /posts/:slug
 /about
```

### 前台展示内容

* 最新视频
* 推荐视频
* 最新文章
* 分类或标签
* 视频播放页
* post 内容页

---

## 2. 管理后台

建议页面：

```text
/admin/login
/admin
/admin/videos
/admin/videos/new
/admin/videos/:id/edit
/admin/posts
/admin/posts/new
/admin/posts/:id/edit
```

### 后台功能模块

* 登录页
* 仪表盘
* 视频管理
* post 管理

---

# 四、数据设计

---

## 1. 管理员表 `admins`

```sql
CREATE TABLE admins (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  nickname VARCHAR(50),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

说明：

* 不存明文密码
* 使用 bcrypt 哈希

---

## 2. 视频表 `videos`

```sql
CREATE TABLE videos (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  description TEXT,
  video_url VARCHAR(500) NOT NULL,
  cover_url VARCHAR(500),
  duration INT DEFAULT 0,
  tags VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  published_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 字段说明

* `title`：标题
* `slug`：详情页路径标识
* `description`：简介
* `video_url`：七牛视频地址
* `cover_url`：封面地址
* `status`：`draft` / `published`
* `published_at`：发布时间

---

## 3. 文章表 `posts`

```sql
CREATE TABLE posts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  summary TEXT,
  content_markdown LONGTEXT NOT NULL,
  content_html LONGTEXT,
  cover_url VARCHAR(500),
  tags VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  published_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 字段说明

* `content_markdown`：原始 Markdown
* `content_html`：渲染后的 HTML
* `status`：草稿或已发布

---

# 五、权限设计

## 访问规则

| 资源          | 是否需登录 |
| ----------- | ----- |
| 前台页面        | 否     |
| 前台公开视频接口    | 否     |
| 管理后台页面      | 是     |
| 视频管理接口      | 是     |
| post 管理接口   | 是     |
| 上传 token 接口 | 是     |

---

## 登录流程

```text
管理员输入账号密码
   ↓
后端校验账号密码
   ↓
生成 JWT
   ↓
写入 HttpOnly Cookie
   ↓
后续请求自动携带 Cookie
   ↓
后端中间件鉴权
```

---

## 为什么推荐 HttpOnly Cookie

* 比 localStorage 更安全
* 能减少前端被 XSS 窃取 token 的风险
* 适合管理后台

---

# 六、接口设计

---

## 1. 登录接口

### `POST /api/admin/login`

请求：

```json
{
  "username": "admin",
  "password": "123456"
}
```

返回：

```json
{
  "message": "ok"
}
```

---

## 2. 获取管理员信息

### `GET /api/admin/me`

返回：

```json
{
  "id": 1,
  "username": "admin",
  "nickname": "管理员"
}
```

---

## 3. 退出登录

### `POST /api/admin/logout`

---

# 七、视频管理接口

## 1. 获取视频列表

### `GET /api/admin/videos`

支持参数：

* `page`
* `pageSize`
* `keyword`
* `status`

---

## 2. 新建视频

### `POST /api/admin/videos`

请求：

```json
{
  "title": "测试视频",
  "slug": "test-video",
  "description": "这是一个测试视频",
  "video_url": "https://media.example.com/videos/demo.mp4",
  "cover_url": "https://media.example.com/covers/demo.jpg",
  "tags": "测试,演示",
  "status": "published",
  "published_at": "2026-03-20 12:00:00"
}
```

---

## 3. 更新视频

### `PUT /api/admin/videos/:id`

---

## 4. 删除视频

### `DELETE /api/admin/videos/:id`

---

## 5. 生成视频上传凭证

### `GET /api/admin/upload-token?ext=mp4`

返回：

```json
{
  "uploadToken": "xxxx",
  "key": "videos/20260320-abc.mp4",
  "uploadUrl": "https://up.qiniup.com",
  "fileUrl": "https://media.example.com/videos/20260320-abc.mp4"
}
```

说明：

* 只有管理员登录后才能调用
* 上传文件直传七牛
* 后端只负责签名，不中转大文件

---

# 八、post 管理接口

## 1. 获取 post 列表

### `GET /api/admin/posts`

---

## 2. 新建 post

### `POST /api/admin/posts`

请求：

```json
{
  "title": "第一篇文章",
  "slug": "first-post",
  "summary": "这是一篇介绍文章",
  "content_markdown": "# 标题\n\n正文内容",
  "cover_url": "https://media.example.com/post-covers/1.jpg",
  "tags": "公告,介绍",
  "status": "published",
  "published_at": "2026-03-20 12:00:00"
}
```

---

## 3. 更新 post

### `PUT /api/admin/posts/:id`

---

## 4. 删除 post

### `DELETE /api/admin/posts/:id`

---

# 九、前台公开接口

---

## 1. 获取已发布视频列表

### `GET /api/videos`

只返回 `status = published`

---

## 2. 获取视频详情

### `GET /api/videos/:slug`

---

## 3. 获取已发布 post 列表

### `GET /api/posts`

---

## 4. 获取 post 详情

### `GET /api/posts/:slug`

---

# 十、后台页面设计

## 1. 登录页

字段：

* 用户名
* 密码
* 登录按钮

---

## 2. 视频管理页

列表字段建议：

* 标题
* 封面
* 状态
* 发布时间
* 创建时间
* 操作（编辑 / 删除）

按钮：

* 新增视频

---

## 3. 视频编辑页

表单字段：

* 标题
* slug
* 简介
* 封面上传
* 视频上传
* 标签
* 状态
* 发布时间

操作流程：

1. 先上传封面
2. 再上传视频
3. 拿到 URL
4. 提交表单保存视频记录

---

## 4. post 管理页

列表字段：

* 标题
* 状态
* 发布时间
* 更新时间
* 操作

按钮：

* 新建 post

---

## 5. post 编辑页

字段：

* 标题
* slug
* 摘要
* 封面
* Markdown 内容
* 标签
* 状态
* 发布时间

建议：

* 左边编辑 Markdown
* 右边实时预览 HTML

---

# 十一、后端目录结构建议

```text
server/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   ├── env.js
│   │   └── db.js
│   ├── middlewares/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validate.js
│   ├── modules/
│   │   ├── admin/
│   │   │   ├── admin.controller.js
│   │   │   ├── admin.service.js
│   │   │   └── admin.routes.js
│   │   ├── videos/
│   │   │   ├── video.controller.js
│   │   │   ├── video.service.js
│   │   │   └── video.routes.js
│   │   ├── posts/
│   │   │   ├── post.controller.js
│   │   │   ├── post.service.js
│   │   │   └── post.routes.js
│   │   └── upload/
│   │       ├── upload.controller.js
│   │       └── upload.routes.js
│   └── utils/
│       ├── jwt.js
│       ├── password.js
│       ├── slug.js
│       └── markdown.js
├── package.json
└── .env
```

---

# 十二、前端目录结构建议

```text
admin-web/
├── src/
│   ├── pages/
│   │   ├── Login.vue
│   │   ├── Dashboard.vue
│   │   ├── VideoList.vue
│   │   ├── VideoEdit.vue
│   │   ├── PostList.vue
│   │   └── PostEdit.vue
│   ├── components/
│   │   ├── AdminLayout.vue
│   │   ├── VideoForm.vue
│   │   ├── PostForm.vue
│   │   └── MarkdownEditor.vue
│   ├── api/
│   │   ├── auth.js
│   │   ├── videos.js
│   │   └── posts.js
│   ├── router/
│   │   └── index.js
│   └── main.js
```

---

# 十三、核心实现要点

## 1. 密码加密

不能存明文密码。

推荐：

* bcrypt 哈希存储
* 登录时 compare

---

## 2. slug 自动生成

示例：

* 标题：`我的第一篇文章`
* slug：`my-first-post`

如果重复：

* `my-first-post-2`

---

## 3. Markdown 渲染

保存时流程：

```text
管理员输入 Markdown
   ↓
后端接收 content_markdown
   ↓
转换为 HTML
   ↓
同时存 content_markdown 和 content_html
```

优点：

* 前台展示快
* 后台还能继续编辑原始 Markdown

---

## 4. 文件上传分类

建议七牛 key 规范：

```text
videos/2026/03/20/xxxx.mp4
covers/2026/03/20/xxxx.jpg
posts/2026/03/20/xxxx.jpg
```

优点：

* 方便管理
* 后期好做清理

---

# 十四、MVP 版本建议

为了尽快上线，建议先做这版：

## 第一阶段必须有

* 管理员登录
* 视频增删改查
* post 增删改查
* 七牛上传
* 前台视频列表和 post 列表

## 第二阶段再做

* 多管理员
* 标签分类
* 搜索
* 视频统计
* post SEO
* 评论系统

---

# 十五、最小上线流程

## 步骤 1：准备七牛云

* 创建 `site-bucket`
* 创建 `media-bucket`
* 创建 `image-bucket`

## 步骤 2：部署后端

* 配置数据库
* 配置 JWT 密钥
* 配置七牛 AK/SK

## 步骤 3：初始化管理员账号

* 手动插入一条 admin
* 密码用 bcrypt 加密

## 步骤 4：部署前台和后台

* 前台一个静态站
* 后台一个静态站
* 后端单独部署

## 步骤 5：测试完整流程

* 登录后台
* 上传视频
* 创建视频记录
* 发布 post
* 前台查看效果

---

# 十六、环境变量示例

```env
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=video_site
DB_USER=root
DB_PASSWORD=123456

JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRES_IN=7d

QINIU_ACCESS_KEY=your_access_key
QINIU_SECRET_KEY=your_secret_key
QINIU_BUCKET=media-bucket
QINIU_DOMAIN=https://media.example.com

COOKIE_SECRET=replace_this_too
NODE_ENV=production
```

---

# 十七、安全建议

## 必做

* 后台接口全部鉴权
* Cookie 设置 HttpOnly
* 限制登录失败次数
* 上传接口仅管理员可用
* 校验上传扩展名
* 限制文件大小
* 后台表单都做服务端校验

## 建议做

* CSRF 防护
* 操作日志
* 删除改成软删除
* 数据库定时备份

---

# 十八、后续可升级能力

* 视频分类
* 专题页
* 首页推荐位
* 封面裁剪
* Markdown 图片上传
* 富文本编辑器
* 草稿自动保存
* 定时发布
* SEO 优化
* 站点统计

---

# 十九、最终推荐方案

## 适合你的低成本版本

### 文件存储

* 七牛云 Kodo

### 后端

* Node.js + Express

### 数据库

* MySQL 或 PostgreSQL

### 后台

* Vue Admin

### 前台

* Vue / Nuxt / 普通静态站都行

---

# 二十、总结

这套方案已经覆盖：

* 管理员登录
* 管理员维护视频
* 管理员发布维护 post
* 七牛云上传与播放
* 前台展示
* 基础权限和数据设计

它适合：

* 小型内容站
* 视频 + 文章结合的网站
* 国内访问优先
* 先快速上线、后逐步升级

---

如果你要，我下一步可以直接继续给你一份 **数据库表结构 + 后端 API 示例 + 管理后台页面清单** 的更细化 Markdown。

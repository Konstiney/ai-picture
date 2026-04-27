# AI 图片生成平台 - 完整功能版 PRD

> 文档版本：v1.0  
> 创建日期：2025年4月  
> 目标：完整的企业级 AI 图片生成平台，包含所有核心和增值功能

---

## 1. 产品概述

### 1.1 产品定位
一个面向创意设计和内容创作场景的全功能 **AI 图片生成平台**，集成字节跳动豆包大模型能力，为用户提供专业的 AI 绘画体验。

### 1.2 核心价值主张
- **国产 AI 能力**：基于豆包 Seedream 模型，中文理解更精准
- **风格多样化**：支持吉卜力、油画、赛博朋克等多种艺术风格
- **历史管理**：完整的作品库管理，支持原图/缩略图双存储
- **云原生架构**：容器化部署，异步处理，易于扩展

### 1.3 功能版本对比

| 功能模块 | MVP 精简版 | 技术栈完整版 | 完整功能版 |
|---------|-----------|-------------|-----------|
| 用户系统 | 基础注册登录 | 完整用户信息 | + 存储配额、统计 |
| 文生图 | 同步调用 | 同步调用 | + 异步队列、参数调节 |
| 图生图 | 基础功能 | 预留接口 | 完整实现 + 多图融合 |
| 历史管理 | 基础列表 | 分页列表 | + 筛选、批量、分享 |
| 增值功能 | 无 | 无 | 提示词辅助、预设、统计 |

---

## 2. 目标用户

### 2.1 用户画像

| 用户类型 | 描述 | 核心需求 |
|---------|------|---------|
| **设计师** | 专业视觉设计人员 | 快速生成创意原型和概念图 |
| **内容创作者** | 自媒体、博主 | 为文章、视频配图 |
| **普通用户** | AI 绘画爱好者 | 体验 AI 绘画乐趣 |
| **企业用户** | 小型团队 | 团队协作、共享资源 |

### 2.2 用户场景

- **场景1**：设计师输入 "赛博朋克风格的城市夜景"，快速获取灵感素材
- **场景2**：自媒体作者将产品照片转为吉卜力风格，制作特色封面
- **场景3**：普通用户尝试多图融合，创造独特的艺术作品

---

## 3. 功能需求

### 3.1 功能矩阵

| 功能模块 | 功能点 | 优先级 | 技术难点 |
|---------|--------|--------|----------|
| **用户系统** | 注册/登录/登出 | P0 | JWT 认证、密码加密 |
| | 用户信息管理 | P1 | 头像上传、数据验证 |
| | 存储配额管理 | P2 | 配额计算、超限处理 |
| **文生图** | 文本生成图片 | P0 | 豆包 API 集成、异步处理 |
| | 参数调节（尺寸/风格） | P1 | 参数校验、默认值处理 |
| | 生成队列管理 | P1 | 并发控制、状态同步 |
| **图生图** | 本地图片上传 | P0 | Base64 转换、文件验证 |
| | 风格转换 | P0 | 提示词工程 |
| | URL 图片输入 | P2 | 外链下载、防盗链处理 |
| | 多图融合 | P2 | 多图 Base64 处理 |
| **历史记录** | 作品列表 | P0 | 分页查询、筛选排序 |
| | 原图/缩略图查看 | P0 | 双存储策略、懒加载 |
| | 作品删除 | P1 | 级联删除、软删除设计 |
| | 批量操作 | P2 | 批量删除、批量下载 |
| | 图片分享 | P2 | 分享链接、公开画廊 |
| **增值功能** | 提示词模板 | P3 | 模板管理、自动补全 |
| | 参数预设 | P3 | 预设保存、一键应用 |
| | 使用统计 | P3 | 数据聚合、可视化 |

### 3.2 非功能需求

| 需求类型 | 要求 | 说明 |
|---------|------|------|
| 性能 | 生成时间 5-30秒 | 异步处理，WebSocket 实时通知 |
| 并发 | 支持队列等待 | Celery + Redis 任务队列 |
| 可用性 | 99% 可用 | 容器化部署，健康检查 |
| 安全性 | 企业级安全 | JWT + Refresh Token、API 限流 |
| 可扩展性 | 水平扩展 | 无状态服务设计 |

---

## 4. 技术架构

### 4.1 技术栈选型

| 组件 | 选型 | 版本/说明 |
|------|------|----------|
| 前端框架 | Vue 3 | 组合式 API |
| UI 组件库 | Element Plus | 企业级组件 |
| 状态管理 | Pinia | Vue 官方推荐 |
| 后端框架 | FastAPI | Python 3.10+ |
| 数据库 | PostgreSQL | 15 |
| 缓存 | Redis | latest |
| 对象存储 | MinIO | S3 兼容 |
| 任务队列 | Celery | 异步处理 |
| 容器化 | Docker Compose | 完整编排 |
| 反向代理 | Nginx | 负载均衡 |

### 4.2 系统架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                         前端层 (Frontend)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │   登录页     │  │   创作页     │  │     历史/画廊页      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│                           Vue 3 + Element Plus                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ HTTP/WebSocket
┌─────────────────────────────────────────────────────────────────┐
│                      API 网关层 (Gateway)                        │
│                    Nginx (反向代理 + 负载均衡)                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        后端层 (Backend)                          │
│                     FastAPI (Python 3.10+)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │   用户模块   │  │   生成模块   │  │     存储模块         │   │
│  │   Auth API   │  │   AI Gen API │  │   File/History API   │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
         │                    │                      │
         ▼                    ▼                      ▼
┌──────────────┐    ┌──────────────────┐    ┌──────────────────┐
│  PostgreSQL  │    │   外部服务        │    │     MinIO        │
│  用户/历史   │    │  ┌────────────┐  │    │  对象存储        │
│  元数据存储  │◄──►│  │ 豆包 API   │  │    │  - 原图          │
└──────────────┘    │  │ (文/图生图)│  │    │  - 缩略图        │
                    │  └────────────┘  │    └──────────────────┘
┌──────────────┐    └──────────────────┘
│    Redis     │
│  会话/缓存   │
│  任务队列    │
└──────────────┘
         │
         ▼
┌──────────────┐
│   Celery     │
│  异步任务    │
│  缩略图生成  │
└──────────────┘
```

### 4.3 异步架构设计

**AI 生成是耗时操作（5-30秒），采用异步处理：**

```
用户请求生成图片
       │
       ▼
┌──────────────┐
│  API 接收请求 │  立即返回 task_id
│  创建任务记录 │  状态：pending
└──────────────┘
       │
       ▼
┌──────────────┐
│  后台任务队列 │  Celery + Redis
│  调用豆包 API │  状态：processing
└──────────────┘
       │
       ▼
┌──────────────┐
│  生成完成     │  上传 MinIO
│  更新数据库   │  状态：completed
└──────────────┘
       │
       ▼
┌──────────────┐
│  WebSocket/   │  推送完成通知
│  轮询查询     │
└──────────────┘
```

---

## 5. 数据库设计

### 5.1 ER 图

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    users    │       │   images    │       │  presets    │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │◄──────┤ id (PK)     │       │ id (PK)     │
│ username    │       │ user_id(FK) │       │ user_id(FK) │
│ email       │       │ prompt      │       │ name        │
│ password_hash│      │ type        │       │ params      │
│ avatar      │       │ status      │       └─────────────┘
│ storage_quota│      │ original_key│
│ storage_used │      │ thumb_key   │
│ created_at  │       │ width       │
└─────────────┘       │ height      │
                      │ size_bytes  │
                      │ is_favorite │
                      │ is_public   │
                      │ view_count  │
                      │ created_at  │
                      └─────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │ generation_tasks │
                    ├──────────────────┤
                    │ id (PK)          │
                    │ user_id (FK)     │
                    │ image_id (FK)    │
                    │ task_config      │
                    │ status           │
                    │ priority         │
                    │ started_at       │
                    │ completed_at     │
                    └──────────────────┘
```

### 5.2 表结构定义

#### users 表（用户表）

```sql
CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    username        VARCHAR(50) UNIQUE NOT NULL,
    email           VARCHAR(100) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    avatar_url      VARCHAR(500),
    status          INTEGER DEFAULT 1,
    storage_quota   BIGINT DEFAULT 1073741824,
    storage_used    BIGINT DEFAULT 0,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

#### images 表（图片历史表）

```sql
CREATE TABLE images (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER REFERENCES users(id) ON DELETE CASCADE,
    generation_type VARCHAR(20) NOT NULL,
    prompt          TEXT NOT NULL,
    negative_prompt TEXT,
    model           VARCHAR(50) DEFAULT 'doubao-seedream-5-0',
    size            VARCHAR(20),
    style           VARCHAR(50),
    original_key    VARCHAR(255) NOT NULL,
    thumbnail_key   VARCHAR(255),
    filename        VARCHAR(255),
    mime_type       VARCHAR(50),
    file_size       INTEGER,
    width           INTEGER,
    height          INTEGER,
    source_image_id INTEGER REFERENCES images(id),
    status          VARCHAR(20) DEFAULT 'pending',
    task_id         VARCHAR(100),
    error_message   TEXT,
    is_favorite     BOOLEAN DEFAULT FALSE,
    is_public       BOOLEAN DEFAULT FALSE,
    view_count      INTEGER DEFAULT 0,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_images_user_id ON images(user_id);
CREATE INDEX idx_images_created_at ON images(created_at DESC);
CREATE INDEX idx_images_type ON images(generation_type);
CREATE INDEX idx_images_status ON images(status);
```

#### generation_tasks 表（生成任务表）

```sql
CREATE TABLE generation_tasks (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER REFERENCES users(id) ON DELETE CASCADE,
    image_id        INTEGER REFERENCES images(id) ON DELETE CASCADE,
    task_config     JSONB NOT NULL,
    status          VARCHAR(20) DEFAULT 'pending',
    priority        INTEGER DEFAULT 5,
    started_at      TIMESTAMP,
    completed_at    TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tasks_user_id ON generation_tasks(user_id);
CREATE INDEX idx_tasks_status ON generation_tasks(status);
```

#### user_presets 表（用户参数预设表）

```sql
CREATE TABLE user_presets (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    description     TEXT,
    params          JSONB NOT NULL,
    is_default      BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5.3 Redis 缓存策略

| Key 模式 | 说明 | 过期时间 |
|---------|------|----------|
| `session:{token}` | 用户会话信息 | 24h |
| `user:{id}:quota` | 用户存储配额缓存 | 1h |
| `task:{task_id}` | 生成任务状态缓存 | 30min |
| `rate_limit:{user_id}` | API 调用频率限制 | 1min |
| `gallery:public:recent` | 最近公开作品缓存 | 5min |

---

## 6. API 接口设计

### 6.1 接口概览

| 模块 | 接口 | 方法 | 说明 |
|------|------|------|------|
| **认证** | /api/auth/register | POST | 用户注册 |
| | /api/auth/login | POST | 用户登录 |
| | /api/auth/logout | POST | 用户登出 |
| | /api/auth/refresh | POST | 刷新 Token |
| **用户** | /api/users/me | GET | 获取当前用户信息 |
| | /api/users/me | PUT | 更新用户信息 |
| | /api/users/avatar | POST | 上传头像 |
| **生成** | /api/generate/text2image | POST | 文生图 |
| | /api/generate/image2image | POST | 图生图 |
| | /api/generate/{task_id} | GET | 查询任务状态 |
| | /api/generate/{task_id}/cancel | POST | 取消任务 |
| **历史** | /api/images | GET | 获取作品列表 |
| | /api/images/{id} | GET | 获取作品详情 |
| | /api/images/{id} | DELETE | 删除作品 |
| | /api/images/{id}/download | GET | 下载原图 |
| | /api/images/{id}/favorite | POST | 收藏/取消收藏 |
| **预设** | /api/presets | GET | 获取用户预设 |
| | /api/presets | POST | 创建预设 |
| | /api/presets/{id} | PUT | 更新预设 |
| | /api/presets/{id} | DELETE | 删除预设 |

### 6.2 核心接口详情

#### 文生图接口

```http
POST /api/generate/text2image
Content-Type: application/json
Authorization: Bearer {token}

{
  "prompt": "一只戴着墨镜的猫，赛博朋克风格，霓虹灯",
  "negative_prompt": "模糊，低质量",
  "size": "2K",
  "style": "cyberpunk",
  "output_format": "png",
  "watermark": false
}
```

**响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "task_id": "task_abc123",
    "image_id": 123,
    "status": "pending",
    "estimated_time": 15
  }
}
```

#### 图生图接口

```http
POST /api/generate/image2image
Content-Type: multipart/form-data
Authorization: Bearer {token}

{
  "image": <File> or "https://example.com/img.jpg",
  "prompt": "转为吉卜力动画风格",
  "size": "2K",
  "strength": 0.7
}
```

#### 获取作品列表

```http
GET /api/images?page=1&size=20&type=text2image&sort=created_at_desc
Authorization: Bearer {token}
```

**响应：**
```json
{
  "code": 200,
  "data": {
    "total": 156,
    "page": 1,
    "size": 20,
    "items": [
      {
        "id": 123,
        "generation_type": "text2image",
        "prompt": "一只可爱的猫",
        "thumbnail_url": "https://minio.example.com/thumb/xxx.jpg",
        "width": 2048,
        "height": 2048,
        "is_favorite": false,
        "created_at": "2025-04-17T12:00:00Z"
      }
    ]
  }
}
```

#### 预签名下载链接

```http
GET /api/images/{id}/download?type=original
Authorization: Bearer {token}
```

**响应：**
```json
{
  "code": 200,
  "data": {
    "download_url": "https://minio.example.com/xxx?X-Amz-Algorithm=...",
    "expires_in": 300
  }
}
```

### 6.3 WebSocket 实时通知

**连接：** `wss://api.example.com/ws?token={jwt}`

**事件类型：**

```json
// 任务状态更新
{
  "type": "task_update",
  "data": {
    "task_id": "task_abc123",
    "status": "completed",
    "image_id": 123,
    "thumbnail_url": "..."
  }
}

// 进度更新（长任务）
{
  "type": "progress",
  "data": {
    "task_id": "task_abc123",
    "percent": 60,
    "message": "正在生成..."
  }
}
```

---

## 7. 前端页面设计

### 7.1 页面结构

```
App
├── Layout
│   ├── Header (Logo + 导航 + 用户信息)
│   └── Sidebar (快捷菜单)
│
├── 页面
│   ├── Login (登录页)
│   ├── Register (注册页)
│   │
│   ├── Create (创作中心) - 核心页面
│   │   ├── 模式选择 (文生图/图生图)
│   │   ├── 输入区域 (提示词/上传)
│   │   ├── 参数面板 (尺寸/风格/预设)
│   │   └── 结果展示 (生成队列)
│   │
│   ├── Gallery (作品画廊)
│   │   ├── 网格展示
│   │   ├── 筛选栏
│   │   └── 批量操作
│   │
│   ├── ImageDetail (作品详情)
│   │   ├── 大图展示
│   │   ├── 元信息
│   │   └── 操作按钮
│   │
│   ├── Profile (个人中心)
│   │   ├── 用户信息
│   │   ├── 存储统计
│   │   └── 我的预设
│   │
│   └── Settings (设置)
```

### 7.2 核心页面原型

#### 创作中心页 (Create)

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]    创作中心    画廊    [用户头像 ▼]                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  [文生图] [图生图]                                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  描述你想要的画面...                                │   │
│  │  ________________________________________________   │   │
│  │  ________________________________________________   │   │
│  │                                           [提示词▶] │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  参数设置：                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ 尺寸: [2K ▼]  │  │ 风格:[动漫▼] │  │ 预设:[无  ▼] │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
│  [        开始生成        ]                                 │
│                                                             │
│  生成队列：                                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ [图片1] 生成中... ████████░░ 80%                   │   │
│  │ [图片2] 排队中...                                  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### 作品画廊页 (Gallery)

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]    创作中心    画廊    [用户头像 ▼]                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  我的作品                          [筛选 ▼] [排序 ▼] [🔍]  │
│                                                             │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐            │
│  │ 缩略 │ │ 缩略 │ │ 缩略 │ │ 缩略 │ │ 缩略 │            │
│  │ 图1  │ │ 图2  │ │ 图3  │ │ 图4  │ │ 图5  │            │
│  │ ✓选中│ │      │ │ ✓选中│ │      │ │      │            │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘            │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐            │
│  │ ...  │ │ ...  │ │ ...  │ │ ...  │ │ ...  │            │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘            │
│                                                             │
│  [<<] [<] 第 1 / 8 页 [>] [>>]           [批量删除] [下载] │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 7.3 前端技术实现

**技术栈：**
- Vue 3 (Composition API)
- Vue Router 4
- Pinia (状态管理)
- Element Plus (UI 组件)
- Axios (HTTP 请求)
- Socket.io-client (WebSocket)

**目录结构：**
```
frontend/
├── src/
│   ├── api/              # API 请求封装
│   │   ├── auth.js
│   │   ├── generate.js
│   │   └── images.js
│   ├── components/       # 公共组件
│   │   ├── ImageCard.vue
│   │   ├── ImageGrid.vue
│   │   ├── PromptInput.vue
│   │   └── GenerationQueue.vue
│   ├── views/            # 页面视图
│   │   ├── Login.vue
│   │   ├── Create.vue
│   │   ├── Gallery.vue
│   │   └── Profile.vue
│   ├── stores/           # Pinia 状态
│   │   ├── user.js
│   │   ├── images.js
│   │   └── generate.js
│   ├── utils/            # 工具函数
│   │   ├── request.js
│   │   ├── socket.js
│   │   └── validators.js
│   ├── App.vue
│   └── main.js
├── public/
└── package.json
```

---

## 8. 增值功能设计

### 8.1 智能提示词辅助

**功能描述：** 帮助用户写出更好的 AI 绘画提示词

- **提示词模板库**：预设 "吉卜力风格"、"赛博朋克"、"水墨画" 等模板
- **自动补全**：输入 "猫" 自动提示 "橘猫、黑猫、布偶猫..."
- **提示词优化**：一键扩写简短描述为详细提示词（调用豆包文生文）

### 8.2 生成参数预设

**功能描述：** 保存常用的参数组合

- 用户可以保存 "我常用的动漫风格"：尺寸 2K + 动漫风格 + 无水印
- 生成时一键选择预设
- 支持设置默认预设

### 8.3 生成队列与并发控制

**功能描述：** 管理多任务生成

- 支持同时提交多个生成任务
- 队列显示当前进度（排队中/生成中/已完成）
- 后台限制最大并发数（避免 API 限流）
- 支持取消排队中的任务

### 8.4 图片分享功能

**功能描述：** 作品分享展示

- 生成分享链接（临时访问令牌）
- 导出为社交媒体格式（带水印/无水印选项）
- 公开画廊（用户选择作品公开）

### 8.5 使用统计面板

**功能描述：** 个人使用数据可视化

- 本月生成图片数量
- 常用提示词词云
- 存储空间使用情况
- 风格偏好分析

### 8.6 批量操作

**功能描述：** 高效管理大量作品

- 批量删除
- 批量下载（打包为 ZIP）
- 批量重新生成（基于历史提示词）

---

## 9. 部署架构

### 9.1 Docker Compose 配置

```yaml
version: '3.8'

services:
  # 前端
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  # 后端 API
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/ai_image_db
      - REDIS_URL=redis://redis:6379/0
      - MINIO_ENDPOINT=minio:9000
      - ARK_API_KEY=${ARK_API_KEY}
    depends_on:
      - db
      - redis
      - minio

  # 任务队列
  celery:
    build: ./backend
    command: celery -A app.tasks worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/ai_image_db
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis

  # PostgreSQL
  db:
    image: postgres:15
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=ai_image_db
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password

  # Redis
  redis:
    image: redis:latest
    volumes:
      - redis_data:/data

  # MinIO
  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio_data:/data

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

### 9.2 环境变量配置

```bash
# .env 文件

# 应用配置
APP_NAME=AI Image Studio
APP_ENV=development
DEBUG=true
SECRET_KEY=your-secret-key-here

# 数据库
DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_image_db

# Redis
REDIS_URL=redis://localhost:6379/0

# MinIO
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET_NAME=ai-images

# 豆包 API
ARK_API_KEY=ark-your-api-key
ARK_IMAGE_ENDPOINT=ep-your-endpoint-id

# Celery
CELERY_BROKER_URL=redis://localhost:6379/1
CELERY_RESULT_BACKEND=redis://localhost:6379/2
```

---

## 10. 开发里程碑

### 10.1 第一阶段：基础架构（3-4天）

| 任务 | 预计时间 | 产出 |
|------|---------|------|
| 项目脚手架搭建 | 0.5天 | FastAPI + Vue 3 基础结构 |
| Docker 环境配置 | 0.5天 | docker-compose.yml 可运行 |
| 数据库设计与迁移 | 0.5天 | 表结构 + Alembic 迁移脚本 |
| MinIO 集成 | 0.5天 | 文件上传/下载/缩略图 |
| 用户认证模块 | 1天 | 注册/登录/JWT |
| 接口文档生成 | 0.5天 | Swagger/OpenAPI 文档 |

**里程碑1交付：** 用户可注册登录，可上传下载文件

### 10.2 第二阶段：核心功能（4-5天）

| 任务 | 预计时间 | 产出 |
|------|---------|------|
| 豆包 API 封装 | 1天 | 文生图/图生图接口封装 |
| 异步任务队列 | 1天 | Celery + Redis 异步生成 |
| 文生图功能 | 1天 | 前端界面 + 后端接口 |
| 图生图功能 | 1天 | 图片上传 + Base64 处理 |
| WebSocket 通知 | 0.5天 | 实时状态推送 |
| 缩略图生成 | 0.5天 | Pillow 异步处理 |

**里程碑2交付：** 用户可文生图、图生图，查看生成进度

### 10.3 第三阶段：历史管理（2-3天）

| 任务 | 预计时间 | 产出 |
|------|---------|------|
| 作品列表页 | 1天 | 画廊网格展示 |
| 作品详情页 | 0.5天 | 原图查看/元信息 |
| 批量操作 | 0.5天 | 批量删除/下载 |
| 分页与筛选 | 0.5天 | 按类型/时间筛选 |
| 个人中心 | 0.5天 | 用户信息/存储统计 |

**里程碑3交付：** 完整的历史记录管理功能

### 10.4 第四阶段：增值功能（2-3天）

| 任务 | 预计时间 | 产出 |
|------|---------|------|
| 提示词模板 | 1天 | 预设模板库 |
| 参数预设 | 0.5天 | 保存常用参数 |
| 使用统计 | 0.5天 | 数据可视化面板 |
| 图片分享 | 0.5天 | 分享链接/公开画廊 |

**里程碑4交付：** 完整的 MVP 产品

### 10.5 总体时间估算

- **MVP 核心功能**：9-12天
- **完整功能**：11-15天
- **Buffer 时间**：+20%（测试/修复）

---

## 11. 验收标准

### 11.1 功能验收

| 模块 | 验收标准 |
|------|---------|
| 用户系统 | 能注册、登录、修改信息、上传头像 |
| 文生图 | 支持参数调节，异步生成，实时通知 |
| 图生图 | 支持本地上传、URL输入、多图融合 |
| 历史记录 | 支持分页、筛选、批量操作、收藏 |
| 作品分享 | 能生成分享链接，公开画廊展示 |
| 预设管理 | 能保存、加载、删除参数预设 |

### 11.2 性能验收

| 指标 | 标准 |
|------|------|
| 文生图响应 | < 30秒 |
| 图生图响应 | < 30秒 |
| 列表加载 | < 1秒 |
| 并发处理 | 支持 5 个任务并发 |

### 11.3 安全验收

| 检查项 | 标准 |
|--------|------|
| 认证 | JWT + Refresh Token 机制 |
| 密码 | bcrypt 加密存储 |
| 限流 | API 调用频率限制 |
| 文件 | 文件类型、大小验证 |

---

## 12. 项目结构

```
ai-image-studio/
├── backend/                    # FastAPI 后端
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py            # 应用入口
│   │   ├── config.py          # 配置管理
│   │   ├── database.py        # 数据库连接
│   │   ├── models/            # SQLAlchemy 模型
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── image.py
│   │   │   └── task.py
│   │   ├── routers/           # API 路由
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── generate.py
│   │   │   ├── images.py
│   │   │   └── presets.py
│   │   ├── services/          # 业务逻辑
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── doubao_service.py
│   │   │   ├── minio_service.py
│   │   │   └── image_service.py
│   │   ├── tasks/             # Celery 异步任务
│   │   │   ├── __init__.py
│   │   │   └── generation.py
│   │   └── utils/             # 工具函数
│   │       ├── jwt.py
│   │       ├── password.py
│   │       └── image_processor.py
│   ├── migrations/            # Alembic 迁移
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/                   # Vue 3 前端
│   ├── src/
│   │   ├── api/               # API 请求
│   │   ├── components/        # 公共组件
│   │   ├── views/             # 页面视图
│   │   ├── stores/            # Pinia 状态
│   │   ├── utils/             # 工具函数
│   │   ├── App.vue
│   │   └── main.js
│   ├── public/
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml          # Docker 编排
├── .env.example                # 环境变量示例
└── README.md                   # 项目说明
```

---

## 13. 技术亮点总结

### 13.1 架构亮点

1. **云原生设计**
   - 容器化部署（Docker Compose）
   - 对象存储（MinIO S3 兼容）
   - 水平扩展能力（无状态服务）

2. **异步处理**
   - AI 生成异步化，避免 HTTP 超时
   - WebSocket 实时推送，用户体验流畅
   - 任务队列 + 并发控制，防止 API 限流

3. **双存储策略**
   - 原图 + 缩略图分离存储
   - 预签名 URL 保护私有资源
   - 自动缩略图生成（异步）

### 13.2 代码亮点

1. **类型安全**
   - FastAPI 自动数据校验和文档
   - TypeScript 前端类型定义
   - Pydantic 模型验证

2. **安全设计**
   - JWT Token + Refresh Token 机制
   - 密码 bcrypt 加密
   - API 调用频率限制
   - SQL 注入防护（ORM）

3. **性能优化**
   - Redis 缓存热点数据
   - 数据库索引优化
   - 图片懒加载 + 缩略图

### 13.3 展示亮点

1. **完整的 DevOps 实践**
   - Docker 化部署
   - 环境变量配置分离
   - 数据库迁移脚本

2. **现代前端工程**
   - Vue 3 Composition API
   - 状态管理（Pinia）
   - 组件化设计

3. **AI 集成经验**
   - 第三方 API 封装
   - 异步任务处理
   - Base64/URL 图片处理

4. **数据设计能力**
   - 完整的 ER 设计
   - 索引优化
   - 软删除/审计字段

---

## 附录

### A. 参考资源

- [豆包 API 文档](https://www.volcengine.com/docs/82379/1541523)
- [FastAPI 官方文档](https://fastapi.tiangolo.com/)
- [Vue 3 官方文档](https://vuejs.org/)
- [MinIO Python SDK](https://min.io/docs/minio/linux/developers/python/minio-py.html)
- [Celery 官方文档](https://docs.celeryq.dev/)

### B. 豆包 API 参数说明

| 参数 | 类型 | 说明 |
|------|------|------|
| model | string | 模型端点 ID |
| prompt | string | 提示词 |
| size | string | 图片尺寸：2K/4K |
| output_format | string | 输出格式：png/jpeg |
| watermark | boolean | 是否添加水印 |
| image | string | 图生图时的参考图片 (base64) |

---

**文档结束**

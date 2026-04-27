# AI 图片生成平台 - 技术栈完整版 PRD

> 文档版本：v1.0  
> 创建日期：2025年4月  
> 目标：展示完整技术栈，功能精简但架构企业级

---

## 1. 产品概述

### 1.1 产品定位
面向技术面试展示的 AI 图片生成平台，采用完整的企业级技术栈，功能精简但架构完整。

### 1.2 核心价值主张
- **技术完整性**：Docker + PostgreSQL + Redis + MinIO + Vue3 + FastAPI
- **企业级架构**：分层设计、服务封装、依赖注入
- **可演示性**：6-8小时可完成，可现场演示

### 1.3 与 MVP 版差异

| 维度 | MVP 精简版 | 技术栈完整版 |
|------|-----------|-------------|
| 数据库 | SQLite | PostgreSQL |
| 缓存 | 无 | Redis |
| 对象存储 | 本地文件 | MinIO (S3兼容) |
| 部署 | 单机运行 | Docker Compose |
| 缩略图 | 无 | Pillow 生成 |
| 预签名URL | 无 | 有 |

---

## 2. 目标用户

| 用户类型 | 需求描述 | 使用场景 |
|---------|---------|---------|
| 技术面试官 | 评估技术架构能力 | 查看代码结构和设计 |
| 开发者 | 学习企业级项目架构 | 参考项目组织方式 |
| 个人用户 | 体验 AI 图片生成 | 文生图、作品管理 |

---

## 3. 功能需求

### 3.1 功能范围（3个核心模块）

| 模块 | 功能点 | 优先级 | 说明 |
|------|--------|--------|------|
| 用户认证 | 用户注册 | P0 | 用户名+密码 |
| | 用户登录 | P0 | JWT Token |
| | 获取当前用户 | P0 | 用户信息接口 |
| 文生图 | 文本生成图片 | P0 | 同步调用豆包 API |
| | 图片保存到 MinIO | P0 | 原图+缩略图 |
| | 生成记录入库 | P0 | PostgreSQL |
| 作品库 | 列表展示 | P0 | 缩略图网格 |
| | 查看原图 | P0 | 预签名 URL |
| | 删除作品 | P0 | DB+MinIO 级联 |

### 3.2 不做功能

- ❌ 图生图（保留接口，可后续扩展）
- ❌ 批量操作
- ❌ 图片分享
- ❌ 使用统计
- ❌ 提示词模板
- ❌ 参数预设
- ❌ 异步队列（同步简化）

### 3.3 非功能需求

| 需求类型 | 要求 | 说明 |
|---------|------|------|
| 性能 | 生成时间 5-15秒 | 同步调用 |
| 安全性 | JWT + 密码加密 | bcrypt |
| 可扩展性 | 分层架构 | 便于后续添加功能 |
| 可维护性 | 服务封装 | DoubaoService、MinIOService |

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
| 容器化 | Docker Compose | 5 个服务 |

### 4.2 系统架构图

```
┌─────────────────────────────────────────────────────────┐
│  Frontend (Vue 3 + Vite + Element Plus)                 │
│  - Axios (HTTP)                                          │
│  - Pinia (State)                                         │
└─────────────────────────────────────────────────────────┘
                              │
                              ▼ HTTP
┌─────────────────────────────────────────────────────────┐
│  Backend (FastAPI)                                      │
│  - RESTful API                                          │
│  - JWT 认证                                             │
│  - 异步 HTTP 客户端 (httpx)                              │
└─────────────────────────────────────────────────────────┘
         │              │              │
         ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ PostgreSQL   │ │    Redis     │ │    MinIO     │
│ 用户+历史    │ │  会话+缓存   │ │  图片存储    │
│ 元数据       │ │  (预留)      │ │  原图+缩略图 │
└──────────────┘ └──────────────┘ └──────────────┘
```

### 4.3 Docker Compose 服务

```yaml
services:
  - postgres:15      # 主数据库
  - redis:latest     # 缓存+会话
  - minio/minio      # 对象存储
  - backend          # FastAPI
  - frontend         # Vue 3 (nginx)
```

### 4.4 分层架构

```
Request
   │
   ▼
Router (API 路由)
   │
   ▼
Service (业务逻辑)
   │
   ├── DoubaoService (豆包 API)
   ├── MinIOService (对象存储)
   └── ImageService (数据库)
   │
   ▼
Model (数据模型)
   │
   ├── PostgreSQL (SQLAlchemy)
   └── MinIO (S3 API)
```

---

## 5. 数据库设计

### 5.1 ER 图

```
┌─────────────┐       ┌─────────────┐
│    users    │       │   images    │
├─────────────┤       ├─────────────┤
│ id (PK)     │◄──────┤ id (PK)     │
│ username    │       │ user_id(FK) │
│ email       │       │ prompt      │
│ password_hash│      │ original_key│
│ avatar_url  │       │ thumbnail_key│
│ created_at  │       │ width       │
└─────────────┘       │ height      │
                      │ file_size   │
                      │ created_at  │
                      └─────────────┘
```

### 5.2 表结构定义

#### users 表

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

#### images 表

```sql
CREATE TABLE images (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    prompt TEXT NOT NULL,
    original_key VARCHAR(255) NOT NULL,
    thumbnail_key VARCHAR(255),
    width INTEGER,
    height INTEGER,
    file_size INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_images_user_id ON images(user_id);
CREATE INDEX idx_images_created_at ON images(created_at DESC);
```

### 5.3 字段说明

| 表名 | 字段名 | 类型 | 说明 |
|------|--------|------|------|
| users | id | SERIAL | 主键，自增 |
| users | username | VARCHAR(50) | 用户名，唯一 |
| users | email | VARCHAR(100) | 邮箱，唯一 |
| users | password_hash | VARCHAR(255) | bcrypt 加密 |
| users | avatar_url | VARCHAR(500) | 头像 MinIO key |
| users | created_at | TIMESTAMP | 创建时间 |
| images | id | SERIAL | 主键，自增 |
| images | user_id | INTEGER | 外键 → users.id |
| images | prompt | TEXT | 提示词 |
| images | original_key | VARCHAR(255) | MinIO 原图 key |
| images | thumbnail_key | VARCHAR(255) | MinIO 缩略图 key |
| images | width | INTEGER | 图片宽度 |
| images | height | INTEGER | 图片高度 |
| images | file_size | INTEGER | 文件大小(字节) |
| images | created_at | TIMESTAMP | 创建时间 |

---

## 6. API 接口设计

### 6.1 接口列表（9个接口）

| 接口 | 方法 | 功能 | 认证 |
|------|------|------|------|
| /api/auth/register | POST | 用户注册 | 否 |
| /api/auth/login | POST | 用户登录 | 否 |
| /api/auth/me | GET | 获取当前用户 | 是 |
| /api/generate | POST | 文生图（同步） | 是 |
| /api/images | GET | 获取历史列表 | 是 |
| /api/images/{id} | GET | 获取图片详情 | 是 |
| /api/images/{id} | DELETE | 删除图片 | 是 |
| /api/images/{id}/download | GET | 下载原图 | 是 |

### 6.2 接口详情

#### 用户注册

```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "test",
  "email": "test@example.com",
  "password": "123456"
}
```

**响应：**
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 1,
    "username": "test",
    "email": "test@example.com"
  }
}
```

#### 用户登录

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "test",
  "password": "123456"
}
```

**响应：**
```json
{
  "code": 200,
  "data": {
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "token_type": "bearer"
  }
}
```

#### 文生图

```http
POST /api/generate
Content-Type: application/json
Authorization: Bearer {token}

{
  "prompt": "一只可爱的猫咪"
}
```

**响应：**
```json
{
  "code": 200,
  "data": {
    "image": {
      "id": 1,
      "prompt": "一只可爱的猫咪",
      "thumbnail_url": "https://minio.example.com/thumb/xxx.png?X-Amz-Algorithm=...",
      "width": 2048,
      "height": 2048,
      "created_at": "2025-04-17T12:00:00Z"
    }
  }
}
```

#### 获取作品列表

```http
GET /api/images?page=1&size=20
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
        "id": 1,
        "prompt": "一只可爱的猫咪",
        "thumbnail_url": "https://minio.example.com/thumb/xxx.png?X-Amz-Algorithm=...",
        "width": 2048,
        "height": 2048,
        "created_at": "2025-04-17T12:00:00Z"
      }
    ]
  }
}
```

#### 预签名下载链接

```http
GET /api/images/1/download
Authorization: Bearer {token}
```

**响应：**
```json
{
  "code": 200,
  "data": {
    "download_url": "https://minio.example.com/original/xxx.png?X-Amz-Algorithm=...",
    "expires_in": 300
  }
}
```

---

## 7. 页面设计

### 7.1 页面结构

```
App.vue
├── Layout
│   ├── Header (Logo + 导航 + 用户头像)
│   └── Main Content
│
├── 页面
│   ├── Login.vue (登录/注册)
│   ├── Generate.vue (创作页 - 核心)
│   └── Gallery.vue (画廊页)
```

### 7.2 页面原型

#### 创作页 (Generate.vue)

```
┌─────────────────────────────────────────────────────────┐
│  [Logo]    创作    画廊    [用户头像 ▼]                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  描述你想要的画面...                            │   │
│  │                                                 │   │
│  │                                                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  [        开始生成        ]                             │
│                                                         │
│  生成结果：                                             │
│  ┌─────────────────────────────────────────────────┐   │
│  │                                                 │   │
│  │              生成的图片                         │   │
│  │                                                 │   │
│  │              [下载原图]                         │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### 画廊页 (Gallery.vue)

```
┌─────────────────────────────────────────────────────────┐
│  [Logo]    创作    画廊    [用户头像 ▼]                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  我的作品                          [排序 ▼] [🔍]       │
│                                                         │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐        │
│  │ 缩略 │ │ 缩略 │ │ 缩略 │ │ 缩略 │ │ 缩略 │        │
│  │ 图1  │ │ 图2  │ │ 图3  │ │ 图4  │ │ 图5  │        │
│  │[删除]│ │[删除]│ │[删除]│ │[删除]│ │[删除]│        │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘        │
│                                                         │
│  [<<] [<] 第 1 / 8 页 [>] [>>]                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 7.3 前端技术实现

**技术栈：**
- Vue 3 (Composition API)
- Vue Router 4
- Pinia (状态管理)
- Element Plus (UI 组件)
- Axios (HTTP 请求)

**目录结构：**
```
frontend/
├── src/
│   ├── api/              # API 请求
│   │   ├── auth.js
│   │   ├── generate.js
│   │   └── images.js
│   ├── components/       # 公共组件
│   │   ├── ImageCard.vue
│   │   └── ImageGrid.vue
│   ├── views/            # 页面视图
│   │   ├── Login.vue
│   │   ├── Generate.vue
│   │   └── Gallery.vue
│   ├── stores/           # Pinia 状态
│   │   ├── auth.js
│   │   └── images.js
│   ├── router/
│   │   └── index.js
│   ├── App.vue
│   └── main.js
├── public/
├── Dockerfile
└── package.json
```

---

## 8. 服务封装设计

### 8.1 MinIO 服务封装

```python
# app/services/minio_service.py
from minio import Minio
from app.config import settings

minio_client = Minio(
    settings.MINIO_ENDPOINT,
    access_key=settings.MINIO_ACCESS_KEY,
    secret_key=settings.MINIO_SECRET_KEY,
    secure=False
)

class MinIOService:
    bucket_name = "ai-images"
    
    async def upload(self, file_data: bytes, prefix: str) -> str:
        """上传文件到 MinIO"""
        import uuid
        object_name = f"{prefix}/{uuid.uuid4()}.png"
        
        from io import BytesIO
        minio_client.put_object(
            self.bucket_name,
            object_name,
            BytesIO(file_data),
            length=len(file_data),
            content_type="image/png"
        )
        return object_name
    
    async def get_presigned_url(self, object_name: str, expires: int = 3600) -> str:
        """获取预签名下载链接"""
        from datetime import timedelta
        return minio_client.presigned_get_object(
            self.bucket_name, 
            object_name,
            expires=timedelta(seconds=expires)
        )
```

### 8.2 豆包服务封装

```python
# app/services/doubao_service.py
import httpx
from app.config import settings

class DoubaoService:
    base_url = "https://ark.cn-beijing.volces.com/api/v3"
    
    async def text_to_image(self, prompt: str) -> dict:
        """调用豆包文生图 API"""
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/images/generations",
                headers={
                    "Authorization": f"Bearer {settings.ARK_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": settings.ARK_IMAGE_ENDPOINT,
                    "prompt": prompt,
                    "size": "2K",
                    "output_format": "png",
                    "watermark": False
                },
                timeout=60.0
            )
            response.raise_for_status()
            data = response.json()
            
            return {
                "url": data["data"][0]["url"],
                "width": int(data["data"][0]["size"].split("x")[0]),
                "height": int(data["data"][0]["size"].split("x")[1])
            }
```

### 8.3 缩略图处理

```python
# app/utils/image_processor.py
from PIL import Image
from io import BytesIO

async def generate_thumbnail(image_data: bytes, size: tuple = (256, 256)) -> bytes:
    """生成缩略图"""
    img = Image.open(BytesIO(image_data))
    img.thumbnail(size, Image.Resampling.LANCZOS)
    
    output = BytesIO()
    img.save(output, format="PNG")
    return output.getvalue()
```

---

## 9. 部署架构

### 9.1 Docker Compose 配置

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: ai_image_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-scripts:/docker-entrypoint-initdb.d
    ports:
      - "5432:5432"

  redis:
    image: redis:latest
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"

  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"

  backend:
    build: ./backend
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@postgres:5432/ai_image_db
      - REDIS_URL=redis://redis:6379/0
      - MINIO_ENDPOINT=minio:9000
      - MINIO_ACCESS_KEY=minioadmin
      - MINIO_SECRET_KEY=minioadmin
      - ARK_API_KEY=${ARK_API_KEY}
      - ARK_IMAGE_ENDPOINT=${ARK_IMAGE_ENDPOINT}
    ports:
      - "8000:8000"
    depends_on:
      - postgres
      - redis
      - minio

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

### 9.2 环境变量配置

```bash
# .env 文件

# 豆包 API
ARK_API_KEY=ark-your-api-key
ARK_IMAGE_ENDPOINT=ep-your-endpoint-id

# 其他配置通过 docker-compose.yml 传入
```

---

## 10. 开发里程碑

### 10.1 时间规划（6-8小时）

| 阶段 | 时间 | 产出 |
|------|------|------|
| 阶段1 | 1.5小时 | Docker 环境可运行 |
| 阶段2 | 3小时 | 后端 API 完成 |
| 阶段3 | 2小时 | 前端页面完成 |
| 阶段4 | 1.5小时 | 联调测试通过 |

### 10.2 详细任务分解

#### 阶段1：基础设施

| 任务 | 时间 | 产出 |
|------|------|------|
| Docker Compose 配置 | 20min | 5 个服务可启动 |
| 数据库初始化脚本 | 10min | init.sql |
| 后端项目结构 | 30min | FastAPI 框架 |
| 前端项目创建 | 20min | Vue 3 + Element Plus |
| 环境变量配置 | 10min | .env 文件 |

#### 阶段2：后端开发

| 任务 | 时间 | 产出 |
|------|------|------|
| 数据库模型 | 30min | User + Image 模型 |
| MinIO 服务封装 | 30min | 上传 + 预签名URL |
| 豆包 API 封装 | 30min | text_to_image |
| 图片处理工具 | 20min | 缩略图生成 |
| 认证路由 | 40min | 注册/登录/JWT |
| 生成路由 | 40min | /api/generate |
| 图片管理路由 | 30min | CRUD + 下载 |

#### 阶段3：前端开发

| 任务 | 时间 | 产出 |
|------|------|------|
| API 封装 | 20min | auth.js + generate.js + images.js |
| 登录页 | 20min | Login.vue |
| 创作页 | 40min | Generate.vue |
| 画廊页 | 30min | Gallery.vue |
| 路由配置 | 10min | 页面跳转 |

#### 阶段4：联调测试

| 任务 | 时间 | 产出 |
|------|------|------|
| 前后端联调 | 40min | 修复接口问题 |
| 全流程测试 | 20min | 注册→生成→查看→删除 |
| Bug 修复 | 30min | 修复问题 |

---

## 11. 验收标准

### 11.1 功能验收

| 功能 | 验收标准 |
|------|---------|
| Docker 环境 | docker-compose up 一键启动 5 个服务 |
| 用户认证 | 能注册、登录、获取当前用户信息 |
| 文生图 | 输入文字后生成图片，保存到 MinIO |
| 双存储 | 同时保存原图和缩略图 |
| 作品库 | 列表展示缩略图，点击查看原图 |
| 删除作品 | 从数据库和 MinIO 同时删除 |

### 11.2 代码质量检查

| 检查项 | 标准 |
|--------|------|
| 分层架构 | Router → Service → Model 清晰分层 |
| 类型定义 | Pydantic Schema 完整 |
| 错误处理 | try-except + HTTPException |
| 环境变量 | 无硬编码密钥 |
| 服务封装 | DoubaoService、MinIOService 独立封装 |

### 11.3 应急方案

| 问题 | 解决方案 |
|------|---------|
| 缩略图来不及 | 直接显示原图缩小版，保留代码框架 |
| MinIO 配置问题 | 先用本地文件存储，接口保持不变 |
| 前端样式问题 | 用 Element Plus 默认样式 |
| 豆包 API 问题 | Mock 返回固定图片 URL |

---

## 12. 项目结构

```
ai-image-studio/
├── docker-compose.yml          # 完整 5 个服务
├── .env                        # 环境变量
│
├── backend/                    # FastAPI
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py            # 入口
│   │   ├── config.py          # 配置
│   │   ├── database.py        # PG 连接
│   │   ├── dependencies.py    # 依赖注入
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   └── image.py
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── generate.py
│   │   │   └── images.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── doubao_service.py
│   │   │   ├── minio_service.py
│   │   │   └── image_service.py
│   │   └── utils/
│   │       ├── jwt.py
│   │       ├── password.py
│   │       └── image_processor.py
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/                   # Vue 3
│   ├── src/
│   │   ├── api/
│   │   │   ├── auth.js
│   │   │   ├── generate.js
│   │   │   └── images.js
│   │   ├── components/
│   │   │   ├── ImageCard.vue
│   │   │   └── ImageGrid.vue
│   │   ├── views/
│   │   │   ├── Login.vue
│   │   │   ├── Generate.vue
│   │   │   └── Gallery.vue
│   │   ├── stores/
│   │   │   ├── auth.js
│   │   │   └── images.js
│   │   ├── router/
│   │   │   └── index.js
│   │   ├── App.vue
│   │   └── main.js
│   ├── Dockerfile
│   └── package.json
│
└── init-scripts/              # 初始化脚本
    └── init.sql               # 数据库初始化
```

---

## 附录

### A. 展示亮点

#### 技术架构
- **容器化部署**：5 个服务的 Docker Compose 编排
- **对象存储**：MinIO S3 兼容 API，预签名 URL
- **数据库设计**：PG 关系模型 + 外键关联
- **缓存策略**：Redis 会话管理（预留扩展）

#### 代码质量
- **分层架构**：清晰的分层，依赖注入
- **服务封装**：DoubaoService、MinIOService 封装
- **异步处理**：FastAPI async/await
- **图片处理**：Pillow 缩略图生成

#### 完整流程
- 从输入到图片展示的完整链路
- 用户隔离（每个用户只能看自己的作品）
- 数据持久化（数据库+对象存储）

### B. 参考资源

- [豆包 API 文档](https://www.volcengine.com/docs/82379/1541523)
- [FastAPI 官方文档](https://fastapi.tiangolo.com/)
- [Vue 3 官方文档](https://vuejs.org/)
- [MinIO Python SDK](https://min.io/docs/minio/linux/developers/python/minio-py.html)

---

**文档结束**

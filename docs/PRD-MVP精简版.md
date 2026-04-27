# AI 图片生成平台 - MVP 精简版 PRD

> 文档版本：v1.0  
> 创建日期：2025年4月  
> 目标：一个下午（4-6小时）完成的最小可行产品

---

## 1. 产品概述

### 1.1 产品定位
面向个人用户的最简版 AI 图片生成工具，支持基础的文字生成图片和图片风格转换功能。

### 1.2 核心价值主张
- **极速开发**：4-6小时完成可用产品
- **极简技术栈**：单文件后端 + CDN 前端
- **完整闭环**：从输入到图片展示的完整流程

---

## 2. 目标用户

| 用户类型 | 需求描述 | 使用场景 |
|---------|---------|---------|
| 个人体验者 | 快速体验 AI 绘画 | 输入描述生成图片 |
| 内容创作者 | 快速获取配图 | 文生图获取文章配图 |
| 学习者 | 学习 AI 应用开发 | 参考项目结构 |

---

## 3. 功能需求

### 3.1 功能矩阵

| 模块 | 功能点 | 优先级 | 说明 |
|------|--------|--------|------|
| 用户系统 | 用户注册 | P0 | 用户名+密码，存 SQLite |
| | 用户登录 | P0 | JWT Token 认证 |
| 文生图 | 文本生成图片 | P0 | 同步调用豆包 API |
| 图生图 | 上传图片转换 | P0 | 支持本地图片上传 |
| 历史记录 | 作品列表 | P0 | 当前用户的生成历史 |
| | 删除作品 | P1 | 删除图片和记录 |

### 3.2 非功能需求

| 需求类型 | 要求 | 说明 |
|---------|------|------|
| 性能 | 生成时间 5-15秒 | 同步调用，前端显示 loading |
| 可用性 | 单用户可用 | 无需考虑高并发 |
| 可维护性 | 单文件代码 | 后端 main.py 包含全部逻辑 |

---

## 4. 技术架构

### 4.1 技术栈选型

| 组件 | 选型 | 版本/说明 |
|------|------|----------|
| 前端框架 | Vue 3 | CDN 引入，无需构建 |
| 后端框架 | FastAPI | Python 3.10+ |
| 数据库 | SQLite | 单文件，零配置 |
| 图片存储 | 本地文件系统 | /static/images/ |
| 认证方式 | JWT | 简单版 Token |

### 4.2 系统架构图

```
┌─────────────────────────────────────┐
│  Frontend (Vue 3 CDN)               │
│  - Element Plus (可选)              │
│  - Axios                            │
└─────────────────────────────────────┘
                  │
                  ▼ HTTP
┌─────────────────────────────────────┐
│  Backend (FastAPI)                  │
│  - RESTful API                      │
│  - JWT 认证                         │
│  - SQLite CRUD                      │
└─────────────────────────────────────┘
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
┌──────────────┐   ┌──────────────────┐
│   SQLite     │   │   豆包 API        │
│  database.db │   │  文生图/图生图    │
└──────────────┘   └──────────────────┘
        │
        ▼
┌──────────────┐
│ 本地文件系统  │
│ static/images│
└──────────────┘
```

### 4.3 技术选型理由

- **SQLite**: 单文件数据库，无需安装配置，适合个人项目
- **本地存储**: 免去 MinIO 配置，简化部署
- **CDN Vue**: 省去构建步骤，直接编辑 HTML 文件
- **同步调用**: 去掉 Celery，降低复杂度

---

## 5. 数据库设计

### 5.1 ER 图

```
┌─────────────┐       ┌─────────────┐
│    users    │       │   images    │
├─────────────┤       ├─────────────┤
│ id (PK)     │◄──────┤ id (PK)     │
│ username    │       │ user_id(FK) │
│ password_hash│      │ generation_type│
│ created_at  │       │ prompt      │
└─────────────┘       │ image_path  │
                      │ created_at  │
                      └─────────────┘
```

### 5.2 表结构定义

#### users 表

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### images 表

```sql
CREATE TABLE images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    generation_type TEXT NOT NULL,  -- 'text2image' 或 'image2image'
    prompt TEXT NOT NULL,
    image_path TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 5.3 字段说明

| 表名 | 字段名 | 类型 | 说明 |
|------|--------|------|------|
| users | id | INTEGER | 主键，自增 |
| users | username | TEXT | 用户名，唯一 |
| users | password_hash | TEXT | bcrypt 加密后的密码 |
| users | created_at | TIMESTAMP | 创建时间 |
| images | id | INTEGER | 主键，自增 |
| images | user_id | INTEGER | 外键，关联 users.id |
| images | generation_type | TEXT | 生成类型标识 |
| images | prompt | TEXT | 用户输入的提示词 |
| images | image_path | TEXT | 本地图片文件路径 |
| images | created_at | TIMESTAMP | 创建时间 |

---

## 6. API 接口设计

### 6.1 接口列表

| 接口 | 方法 | 功能 | 认证 |
|------|------|------|------|
| /api/register | POST | 用户注册 | 否 |
| /api/login | POST | 用户登录 | 否 |
| /api/generate/text | POST | 文生图 | 是 |
| /api/generate/image | POST | 图生图 | 是 |
| /api/history | GET | 获取历史记录 | 是 |
| /api/images/{id} | DELETE | 删除图片 | 是 |

### 6.2 接口详情

#### 用户注册

```http
POST /api/register
Content-Type: application/x-www-form-urlencoded

username=test&password=123456
```

**响应：**
```json
{
  "message": "registered"
}
```

#### 用户登录

```http
POST /api/login
Content-Type: application/x-www-form-urlencoded

username=test&password=123456
```

**响应：**
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

#### 文生图

```http
POST /api/generate/text
Content-Type: application/x-www-form-urlencoded

token=xxx&prompt=一只可爱的猫咪
```

**响应：**
```json
{
  "image_url": "/static/images/xxx.png"
}
```

#### 图生图

```http
POST /api/generate/image
Content-Type: multipart/form-data

token=xxx&prompt=转为油画风格&image=<File>
```

**响应：**
```json
{
  "image_url": "/static/images/xxx.png"
}
```

#### 获取历史记录

```http
GET /api/history?token=xxx
```

**响应：**
```json
{
  "images": [
    {
      "id": 1,
      "type": "text2image",
      "prompt": "一只可爱的猫咪",
      "url": "/static/images/xxx.png",
      "created_at": "2025-04-17 10:00:00"
    }
  ]
}
```

#### 删除图片

```http
DELETE /api/images/1?token=xxx
```

**响应：**
```json
{
  "message": "deleted"
}
```

---

## 7. 页面设计

### 7.1 页面结构

```
App
├── 未登录状态
│   └── Login.vue (登录/注册)
│
└── 已登录状态
    ├── Header (导航栏)
    │   ├── 创作
    │   └── 历史
    │
    ├── Generate.vue (创作页)
    │   ├── 文生图 Tab
    │   └── 图生图 Tab
    │
    └── History.vue (历史页)
```

### 7.2 页面原型

#### 登录页

```
┌─────────────────────────────────┐
│        AI 图片生成平台           │
│                                 │
│  ┌─────────────────────────┐   │
│  │ 用户名                  │   │
│  └─────────────────────────┘   │
│  ┌─────────────────────────┐   │
│  │ 密码                    │   │
│  └─────────────────────────┘   │
│                                 │
│  [    登 录    ]                │
│  [    注 册    ]                │
│                                 │
└─────────────────────────────────┘
```

#### 创作页

```
┌─────────────────────────────────────────────┐
│  [Logo]    创作    历史    [用户名 ▼]       │
├─────────────────────────────────────────────┤
│                                             │
│  [  文生图  ] [  图生图  ]                   │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │ 描述你想要的画面...                 │   │
│  │                                     │   │
│  │                                     │   │
│  └─────────────────────────────────────┘   │
│                                             │
│  [选择文件] (图生图时显示)                   │
│                                             │
│  [        开始生成        ]                 │
│                                             │
│  ┌─────────────────────────────────────┐   │
│  │                                     │   │
│  │         生成的图片                  │   │
│  │                                     │   │
│  └─────────────────────────────────────┘   │
│                                             │
└─────────────────────────────────────────────┘
```

#### 历史页

```
┌─────────────────────────────────────────────┐
│  [Logo]    创作    历史    [用户名 ▼]       │
├─────────────────────────────────────────────┤
│                                             │
│  我的作品                                   │
│                                             │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │
│  │ 图片 │ │ 图片 │ │ 图片 │ │ 图片 │       │
│  │  1   │ │  2   │ │  3   │ │  4   │       │
│  │[删除]│ │[删除]│ │[删除]│ │[删除]│       │
│  └──────┘ └──────┘ └──────┘ └──────┘       │
│                                             │
└─────────────────────────────────────────────┘
```

### 7.3 技术实现

**Vue 3 CDN 版本：**

```html
<!DOCTYPE html>
<html>
<head>
    <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
    <script src="https://unpkg.com/axios/dist/axios.min.js"></script>
</head>
<body>
    <div id="app"></div>
    <script>
        const { createApp, ref } = Vue;
        // 应用逻辑
    </script>
</body>
</html>
```

---

## 8. 开发里程碑

### 8.1 阶段规划（4-6小时）

| 阶段 | 时间 | 任务 | 产出 |
|------|------|------|------|
| 阶段1 | 2小时 | 后端开发 | 6个 API 接口可用 |
| 阶段2 | 2小时 | 前端开发 | 3个页面完成 |
| 阶段3 | 1-2小时 | 联调测试 | 全流程跑通 |

### 8.2 详细任务分解

#### 阶段1：后端开发

| 任务 | 时间 | 说明 |
|------|------|------|
| 项目初始化 | 15min | requirements.txt、目录结构 |
| 数据库 | 20min | 建表、CRUD 函数 |
| JWT 认证 | 30min | 注册、登录、Token 验证 |
| 豆包 API | 30min | 文生图、图生图封装 |
| 图片存储 | 15min | 下载保存到 static |
| API 路由 | 10min | 6个接口实现 |

#### 阶段2：前端开发

| 任务 | 时间 | 说明 |
|------|------|------|
| HTML 骨架 | 15min | CDN 引入 |
| 登录页 | 30min | 表单 + API 调用 |
| 创作页 | 45min | Tab 切换 + 生成逻辑 |
| 历史页 | 20min | 列表展示 + 删除 |
| 路由切换 | 10min | 页面导航 |

#### 阶段3：联调测试

| 任务 | 时间 | 说明 |
|------|------|------|
| 前后端联调 | 30min | 跨域配置、接口调试 |
| 功能测试 | 30min | 全流程测试 |
| Bug 修复 | 20-40min | 问题修复 |

---

## 9. 验收标准

### 9.1 功能验收

| 功能 | 验收标准 |
|------|---------|
| 用户注册 | 能成功注册新用户，用户名唯一 |
| 用户登录 | 能使用用户名密码登录，返回 Token |
| 文生图 | 输入文字后 5-15 秒显示生成图片 |
| 图生图 | 上传图片后 5-15 秒显示风格转换结果 |
| 历史记录 | 能看到当前用户的所有生成记录 |
| 删除作品 | 能从列表删除，同时删除本地文件 |

### 9.2 应急方案

| 问题 | 解决方案 |
|------|---------|
| 豆包 API 调不通 | 使用 Mock 数据返回固定图片 URL |
| 图片上传问题 | 先做文生图，图生图用 URL 输入 |
| 样式问题 | 使用 Element Plus 默认样式 |
| 登录做不完 | 去掉登录，做成单用户版 |

---

## 10. 项目结构

```
ai-image-studio/
├── backend/
│   ├── main.py              # 单文件后端（全部代码）
│   ├── requirements.txt     # FastAPI + SQLite + httpx
│   └── static/
│       └── images/          # 存放生成的图片
│
├── frontend/
│   └── index.html           # 单文件前端（Vue 3 CDN）
│
├── database.db              # SQLite 数据库文件
└── run.sh / run.bat         # 一键启动脚本
```

---

## 附录

### A. 依赖列表

**requirements.txt:**
```
fastapi
uvicorn
sqlite3
bcrypt
pyjwt
httpx
python-multipart
```

### B. 快速启动

```bash
# 安装依赖
cd backend
pip install -r requirements.txt

# 创建目录
mkdir -p static/images

# 启动后端
python main.py

# 启动前端（新终端）
cd frontend
python -m http.server 8080
```

**访问地址：**
- 前端：http://localhost:8080
- 后端：http://localhost:8000
- API 文档：http://localhost:8000/docs

---

**文档结束**

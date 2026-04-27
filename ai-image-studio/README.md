# AI Image Studio - AI图片生成平台

基于 Vue 3 + FastAPI + PostgreSQL + Redis + MinIO 的企业级 AI 图片生成平台。

## 功能特性

- ✨ **文生图**：根据文字描述生成图片
- 🎨 **图生图**：基于参考图片进行风格转换
- 🖼️ **作品画廊**：查看、下载、管理生成历史
- 👤 **用户认证**：JWT 登录/注册
- 📦 **对象存储**：MinIO S3 兼容存储
- 💾 **数据持久化**：PostgreSQL + Redis

## 技术栈

### 后端
- **FastAPI** - 高性能 Python Web 框架
- **PostgreSQL** - 关系型数据库
- **Redis** - 缓存与会话
- **MinIO** - 对象存储
- **SQLAlchemy** - ORM

### 前端
- **Vue 3** - 渐进式 JS 框架
- **Element Plus** - UI 组件库
- **Pinia** - 状态管理
- **Vue Router** - 路由

### 部署
- **Docker** - 容器化
- **Docker Compose** - 编排

## 快速开始

### 1. 环境要求

- Docker & Docker Compose
- Node.js 20+ (仅开发前端需要)
- Python 3.11+ (仅开发后端需要)

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，填入你的豆包 API 密钥
```

### 3. 启动服务

```bash
docker-compose up -d
```

服务启动后访问：
- 前端: http://localhost
- 后端 API: http://localhost:8000
- API 文档: http://localhost:8000/docs
- MinIO 控制台: http://localhost:9001

### 4. 获取豆包 API 密钥

1. 访问 [火山方舟控制台](https://console.volcengine.com/ark/)
2. 创建 API Key
3. 创建图片生成端点（使用 Seedream 模型）
4. 将密钥填入 `.env` 文件

## 开发模式

### 后端开发

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 前端开发

```bash
cd frontend
npm install
npm run dev
```

## 项目结构

```
ai-image-studio/
├── docker-compose.yml      # Docker 编排配置
├── .env                    # 环境变量
├── backend/                # FastAPI 后端
│   ├── app/
│   │   ├── main.py         # 应用入口
│   │   ├── config.py       # 配置
│   │   ├── database.py     # 数据库
│   │   ├── models/         # 数据模型
│   │   ├── routers/        # API 路由
│   │   ├── services/       # 业务逻辑
│   │   └── utils/          # 工具函数
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/               # Vue3 前端
│   ├── src/
│   │   ├── api/            # API 封装
│   │   ├── views/          # 页面组件
│   │   ├── stores/         # Pinia 状态
│   │   └── styles/         # 全局样式
│   ├── Dockerfile
│   └── package.json
└── init-scripts/           # 数据库初始化
    └── init.sql
```

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/auth/register` | POST | 用户注册 |
| `/api/auth/login` | POST | 用户登录 |
| `/api/auth/me` | GET | 获取当前用户 |
| `/api/generate/text` | POST | 文生图 |
| `/api/generate/image` | POST | 图生图 |
| `/api/images` | GET | 获取图片列表 |
| `/api/images/{id}` | GET | 获取图片详情 |
| `/api/images/{id}` | DELETE | 删除图片 |
| `/api/images/{id}/download` | GET | 获取下载链接 |

## 截图展示

项目包含精美的玻璃拟态 UI 设计：
- 动态渐变背景 + 粒子效果
- 3D 立体按钮 + 悬停动效
- 圆形进度条 + 加载动画
- 图片卡片悬停效果

## 许可证

MIT

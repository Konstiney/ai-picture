# AI 图片生成平台 - 技术栈完整版（功能精简）

> 目标：展示完整技术栈（Docker + PG + Redis + MinIO + Vue3 + FastAPI），但功能范围精简
> 策略：保留企业级技术架构，功能只做最核心的3个模块

---

## 核心设计原则

1. **技术栈完整** - 保留所有企业级组件（Docker、PG、Redis、MinIO）
2. **功能聚焦** - 只实现3个核心功能，但做到极致
3. **代码质量** - 展示最佳实践（分层架构、类型定义、错误处理）

---

## 技术架构（完整版）

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend (Vue 3 + Vite)                                    │
│  - Element Plus UI                                          │
│  - Axios + Pinia                                            │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend (FastAPI)                                          │
│  - RESTful API                                              │
│  - JWT 认证                                                 │
│  - 异步 HTTP 客户端                                         │
└─────────────────────────────────────────────────────────────┘
         │              │              │
         ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ PostgreSQL   │ │    Redis     │ │    MinIO     │
│ 用户+历史    │ │  会话+缓存   │ │  图片存储    │
└──────────────┘ └──────────────┘ └──────────────┘
```

### Docker Compose 服务

```yaml
services:
  - postgres:15     # 主数据库
  - redis:latest    # 缓存+会话
  - minio/minio     # 对象存储
  - backend         # FastAPI
  - frontend        # Vue 3 (nginx)
```

---

## 功能范围（只保留3个核心模块）

### 模块1：用户认证系统 ✅
- 用户注册
- 用户登录
- JWT Token 认证
- 获取当前用户信息

**不做：** 密码找回、邮箱验证、角色权限

### 模块2：文生图生成 ✅
- 输入提示词生成图片
- 同步调用（简化，前端显示loading）
- 图片保存到 MinIO
- 生成记录保存到数据库

**不做：** 图生图、参数调节、批量生成、异步队列

### 模块3：个人作品库 ✅
- 查看自己的生成历史
- 图片列表（缩略图）
- 查看原图
- 删除作品

**不做：** 批量操作、分享、收藏、公开画廊、统计

---

## 数据库设计（精简但完整）

### 表结构

```sql
-- users 表
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- images 表（精简字段）
CREATE TABLE images (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    prompt TEXT NOT NULL,
    original_key VARCHAR(255) NOT NULL,     -- MinIO key
    thumbnail_key VARCHAR(255),              -- MinIO key
    width INTEGER,
    height INTEGER,
    file_size INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**保留的字段：**
- ✅ 原图 + 缩略图（展示 MinIO + 图片处理）
- ✅ 图片元数据（宽高、大小）
- ✅ 外键关联（数据完整性）

**去掉的字段：**
- ❌ 任务状态（只做同步）
- ❌ 生成类型（只做文生图）
- ❌ 分享设置
- ❌ 查看次数

---

## API 接口（精简版）

### 只保留9个接口

| 接口 | 方法 | 功能 |
|------|------|------|
| `/api/auth/register` | POST | 注册 |
| `/api/auth/login` | POST | 登录 |
| `/api/auth/me` | GET | 获取当前用户 |
| `/api/generate` | POST | 文生图（同步） |
| `/api/images` | GET | 获取历史列表 |
| `/api/images/{id}` | GET | 获取图片详情 |
| `/api/images/{id}` | DELETE | 删除图片 |
| `/api/images/{id}/download` | GET | 下载原图 |

### 核心接口

**文生图（同步简化版）**

```python
@app.post("/api/generate")
async def generate_image(
    request: GenerateRequest,
    current_user: User = Depends(get_current_user)
):
    """
    同步文生图接口
    1. 调用豆包 API
    2. 下载图片
    3. 生成缩略图
    4. 上传到 MinIO
    5. 保存数据库记录
    6. 返回结果
    """
    # 调用豆包 API
    result = await doubao_service.text_to_image(request.prompt)
    
    # 下载图片
    image_content = await download_image(result.url)
    
    # 生成缩略图
    thumbnail_content = await generate_thumbnail(image_content)
    
    # 上传到 MinIO
    original_key = await minio_service.upload(image_content, "original")
    thumbnail_key = await minio_service.upload(thumbnail_content, "thumbnail")
    
    # 保存数据库
    image = await image_service.create(
        user_id=current_user.id,
        prompt=request.prompt,
        original_key=original_key,
        thumbnail_key=thumbnail_key,
        width=result.width,
        height=result.height
    )
    
    return {"image": image.to_dict()}
```

---

## 项目结构（完整但精简）

```
ai-image-studio/
├── docker-compose.yml          # 完整5个服务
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
│   │   │   ├── user.py        # User 模型
│   │   │   └── image.py       # Image 模型
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py        # 认证路由
│   │   │   ├── generate.py    # 生成路由
│   │   │   └── images.py      # 图片管理路由
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── doubao_service.py   # 豆包 API 封装
│   │   │   ├── minio_service.py    # MinIO 封装
│   │   │   └── image_service.py
│   │   └── utils/
│   │       ├── jwt.py
│   │       ├── password.py
│   │       └── image_processor.py  # 缩略图生成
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
│   │   │   ├── Generate.vue    # 创作页（核心）
│   │   │   └── Gallery.vue     # 画廊页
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

## 核心代码示例

### 后端：MinIO 服务封装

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
        return minio_client.presigned_get_object(
            self.bucket_name, 
            object_name,
            expires=timedelta(seconds=expires)
        )
```

### 后端：豆包服务封装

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

### 后端：缩略图处理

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

### 前端：核心页面

```vue
<!-- views/Generate.vue -->
<template>
  <div class="generate-page">
    <h1>AI 图片生成</h1>
    
    <!-- 提示词输入 -->
    <el-input
      v-model="prompt"
      type="textarea"
      :rows="4"
      placeholder="描述你想要的图片..."
    />
    
    <!-- 生成按钮 -->
    <el-button 
      type="primary" 
      @click="generate"
      :loading="loading"
    >
      生成图片
    </el-button>
    
    <!-- 结果展示 -->
    <div v-if="generatedImage" class="result">
      <img :src="generatedImage.thumbnail_url" />
      <p>{{ generatedImage.prompt }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { generateApi } from '@/api/generate'

const prompt = ref('')
const loading = ref(false)
const generatedImage = ref(null)

const generate = async () => {
  loading.value = true
  try {
    const res = await generateApi.create({ prompt: prompt.value })
    generatedImage.value = res.image
  } finally {
    loading.value = false
  }
}
</script>
```

---

## Docker Compose 配置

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

---

## 开发时间规划（6-8小时）

### 阶段1：基础设施（1.5小时）

| 任务 | 时间 | 产出 |
|------|------|------|
| Docker Compose 配置 | 20min | docker-compose.yml 可运行 |
| 数据库初始化脚本 | 10min | init.sql |
| 后端项目结构搭建 | 30min | FastAPI 框架运行 |
| 前端项目创建 | 20min | Vue 3 + Element Plus |
| 环境变量配置 | 10min | .env 文件 |

### 阶段2：后端开发（3小时）

| 任务 | 时间 | 产出 |
|------|------|------|
| 数据库模型 | 30min | User + Image 模型 |
| MinIO 服务封装 | 30min | 上传 + 预签名URL |
| 豆包 API 封装 | 30min | text_to_image 方法 |
| 图片处理工具 | 20min | 缩略图生成 |
| 认证路由 | 40min | 注册/登录/JWT |
| 生成路由 | 40min | /api/generate |
| 图片管理路由 | 30min | CRUD + 下载 |

### 阶段3：前端开发（2小时）

| 任务 | 时间 | 产出 |
|------|------|------|
| API 封装 | 20min | auth.js + generate.js + images.js |
| 登录页 | 20min | Login.vue |
| 创作页 | 40min | Generate.vue（核心页面） |
| 画廊页 | 30min | Gallery.vue |
| 路由配置 | 10min | 页面跳转 |

### 阶段4：联调测试（1.5小时）

| 任务 | 时间 | 产出 |
|------|------|------|
| 前后端联调 | 40min | 修复接口问题 |
| 全流程测试 | 20min | 注册→生成→查看→删除 |
| Bug 修复 | 30min | 修复问题 |

---

## 检查清单（完成标准）

### 必须完成（MVP）

- [ ] **Docker 环境**
  - [ ] docker-compose up 一键启动5个服务
  - [ ] 服务间网络互通

- [ ] **用户认证**
  - [ ] 注册（用户名/密码）
  - [ ] 登录（JWT Token）
  - [ ] 获取当前用户信息

- [ ] **文生图**
  - [ ] 输入提示词
  - [ ] 调用豆包 API
  - [ ] 保存到 MinIO（原图+缩略图）
  - [ ] 保存记录到 PostgreSQL
  - [ ] 返回图片 URL

- [ ] **作品库**
  - [ ] 列表展示（缩略图）
  - [ ] 查看原图（预签名URL）
  - [ ] 删除作品（DB+MinIO）

### 代码质量检查

- [ ] 分层架构（Router → Service → Model）
- [ ] 类型定义完整（Pydantic Schema）
- [ ] 错误处理（try-except + HTTPException）
- [ ] 环境变量管理（不硬编码密钥）

---

## 展示亮点（面试重点）

### 技术架构
- **容器化部署**：5个服务的 Docker Compose 编排
- **对象存储**：MinIO S3 兼容API，预签名URL
- **数据库设计**：PG 关系模型 + 外键关联
- **缓存策略**：Redis 会话管理（为后续扩展留接口）

### 代码质量
- **分层架构**：清晰的分层，依赖注入
- **服务封装**：DoubaoService、MinIOService 封装
- **异步处理**：FastAPI async/await
- **图片处理**：Pillow 缩略图生成

### 完整流程
- 从输入到图片展示的完整链路
- 用户隔离（每个用户只能看自己的作品）
- 数据持久化（数据库+对象存储）

---

## 应急方案

如果某个部分时间不够：

1. **缩略图来不及做** → 直接显示原图缩小版，保留代码框架
2. **MinIO 配置有问题** → 先用本地文件存储，接口保持不变
3. **前端样式来不及** → 用 Element Plus 默认样式，功能优先
4. **豆包 API 调不通** → Mock 返回固定图片URL，展示完整流程

**底线目标**：Docker 能启动，能注册登录，能点生成按钮看到图片。

---

## 总结

这个版本平衡了**技术展示**和**开发时间**：

| 维度 | 平衡策略 |
|------|---------|
| 技术栈 | 保留完整企业级技术栈（Docker+PG+Redis+MinIO） |
| 功能范围 | 只保留3个核心模块，但做到极致 |
| 代码质量 | 展示分层架构、服务封装、类型定义 |
| 开发时间 | 6-8小时可完成 |

这样既能展示你的技术深度（用了和大型企业相同的架构），又能确保一个下午能完成并演示。

# AI 图片生成平台 - MVP 精简版计划书

> 目标：一个下午（4-6小时）完成的最小可行产品  
> 策略：做减法，只保留核心功能，快速跑通全流程

---

## 核心原则

1. **极简技术栈** - 去掉所有非必需的组件
2. **本地存储** - 不用 MinIO，直接用本地文件系统
3. **SQLite 数据库** - 不用 PostgreSQL，单文件数据库
4. **同步调用** - 不用 Celery，直接调用豆包 API
5. **单页面优先** - 前端页面越少越好

---

## 技术栈（极简版）

| 组件 | 选型 | 理由 |
|------|------|------|
| 前端 | Vue 3 (CDN) | 不用构建工具，直接用 CDN 引入 |
| 后端 | FastAPI | 快速开发，自动生成文档 |
| 数据库 | SQLite | 单文件，零配置，够用小项目 |
| 图片存储 | 本地文件系统 | /static/images/ 目录 |
| 认证 | JWT (简单版) | 只实现基础登录验证 |

**去掉的组件：**
- ❌ PostgreSQL → ✅ SQLite
- ❌ Redis → ✅ 不用缓存
- ❌ MinIO → ✅ 本地存储
- ❌ Celery → ✅ 同步调用
- ❌ WebSocket → ✅ 轮询或同步返回

---

## 功能裁剪（只保留核心）

### 保留功能（必须实现）

| 功能 | 优先级 | 说明 |
|------|--------|------|
| 用户注册/登录 | P0 | 最简单的 JWT，存 SQLite |
| 文生图 | P0 | 输入文字 → 调用豆包 → 显示图片 |
| 图生图 | P0 | 上传图片 → 调用豆包 → 显示图片 |
| 历史记录列表 | P0 | 显示当前用户的生成历史 |

### 去掉的功能（以后再加）

- ❌ 缩略图生成（直接用原图缩小显示）
- ❌ 批量操作
- ❌ 图片分享
- ❌ 使用统计
- ❌ 提示词模板
- ❌ 参数预设
- ❌ 复杂的状态管理
- ❌ 分页（先显示全部）

---

## 数据库设计（极简版）

### 只保留 2 张表

```sql
-- users 表
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,  -- bcrypt
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- images 表
CREATE TABLE images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    generation_type TEXT NOT NULL,  -- 'text2image' 或 'image2image'
    prompt TEXT NOT NULL,
    image_path TEXT NOT NULL,       -- 本地文件路径
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

**去掉的字段：**
- 缩略图、文件大小、宽高、状态、任务ID、分享设置等

---

## API 接口（极简版）

### 只保留 6 个接口

| 接口 | 方法 | 功能 |
|------|------|------|
| /api/register | POST | 注册 |
| /api/login | POST | 登录，返回 JWT |
| /api/generate/text | POST | 文生图 |
| /api/generate/image | POST | 图生图 |
| /api/history | GET | 获取历史记录 |
| /api/images/{id} | DELETE | 删除图片 |

### 文生图接口（同步返回）

```python
# 后端直接调用豆包 API，等待返回
# 平均耗时 5-15 秒，前端显示 loading

@app.post("/api/generate/text")
async def generate_text2image(prompt: str, user: User = Depends(get_current_user)):
    # 1. 调用豆包 API
    result = await call_doubao_api(prompt=prompt)
    
    # 2. 下载图片到本地
    image_path = f"static/images/{uuid}.png"
    download_image(result.url, image_path)
    
    # 3. 保存记录到数据库
    save_to_db(user.id, "text2image", prompt, image_path)
    
    # 4. 返回结果
    return {"image_url": f"/static/images/{uuid}.png"}
```

---

## 前端页面（极简版）

### 只做 3 个页面

| 页面 | 功能 |
|------|------|
| Login.vue | 登录/注册（可切换） |
| Generate.vue | 创作页面（文生图 + 图生图 Tab） |
| History.vue | 历史记录列表 |

### 页面结构

```
App.vue
├── 未登录 → 显示 Login.vue
└── 已登录 → 显示导航栏 + 当前页面
    ├── Generate.vue（默认页）
    └── History.vue
```

### Vue 3 CDN 版本（不用构建工具）

```html
<!DOCTYPE html>
<html>
<head>
    <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
    <script src="https://unpkg.com/axios/dist/axios.min.js"></script>
    <style>
        /* 简单样式，或引入 Element Plus CDN */
    </style>
</head>
<body>
    <div id="app">
        <!-- 单页面应用 -->
    </div>
    <script>
        const { createApp } = Vue;
        // 简单实现
    </script>
</body>
</html>
```

---

## 项目结构（极简版）

```
ai-image-studio/
├── backend/
│   ├── main.py           # 单文件后端（全部代码）
│   ├── requirements.txt  # FastAPI + SQLite + httpx
│   └── static/
│       └── images/       # 存放生成的图片
│
├── frontend/
│   └── index.html        # 单文件前端（Vue 3 CDN）
│
├── database.db           # SQLite 数据库文件（自动生成）
└── run.sh / run.bat      # 一键启动脚本
```

**单文件后端 main.py 结构：**

```python
# 1. 导入
from fastapi import FastAPI, Depends, HTTPException, File, UploadFile
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import sqlite3
import bcrypt
import jwt
import httpx
import uuid
import os
from datetime import datetime, timedelta

# 2. 配置
app = FastAPI()
DATABASE = "database.db"
STATIC_DIR = "static/images"

# 3. 数据库操作函数
# 4. 认证函数
# 5. 豆包 API 调用函数
# 6. API 路由
# 7. 启动
```

---

## 开发时间分配（4-6小时）

### 阶段 1：后端基础（2小时）

| 任务 | 时间 | 产出 |
|------|------|------|
| 项目初始化 | 15min | 目录结构、requirements.txt |
| SQLite 数据库 | 20min | 建表、基础 CRUD 函数 |
| JWT 认证 | 30min | 注册、登录、依赖注入 |
| 豆包 API 封装 | 30min | 文生图、图生图调用 |
| 图片存储 | 15min | 下载保存到 static |
| API 路由 | 10min | 6个接口实现 |

### 阶段 2：前端基础（2小时）

| 任务 | 时间 | 产出 |
|------|------|------|
| HTML 骨架 | 15min | Vue 3 + Axios CDN 引入 |
| 登录页面 | 30min | 表单 + API 调用 |
| 创作页面 | 45min | 文生图/图生图 Tab + 图片展示 |
| 历史页面 | 20min | 列表展示 + 删除 |
| 路由切换 | 10min | 简单页面切换 |

### 阶段 3：联调测试（1-2小时）

| 任务 | 时间 | 产出 |
|------|------|------|
| 前后端联调 | 30min | 解决跨域、调试接口 |
| 功能测试 | 30min | 全流程测试 |
| 简单美化 | 20min | 基础 CSS 美化 |
| Bug 修复 | 20-40min | 修复问题 |

---

## 快速启动脚本

### run.sh (Linux/Mac)

```bash
#!/bin/bash

# 1. 安装依赖
cd backend
pip install -r requirements.txt

# 2. 创建静态目录
mkdir -p static/images

# 3. 启动后端
cd ..
python backend/main.py &
BACKEND_PID=$!

# 4. 启动前端（简单 HTTP 服务器）
cd frontend
python -m http.server 8080 &
FRONTEND_PID=$!

echo "服务已启动:"
echo "  后端: http://localhost:8000"
echo "  前端: http://localhost:8080"
echo "  API 文档: http://localhost:8000/docs"
echo ""
echo "按 Ctrl+C 停止"

wait
```

### run.bat (Windows)

```bat
@echo off
cd backend
pip install -r requirements.txt
mkdir static\images 2>nul
start python main.py
cd ..\frontend
start python -m http.server 8080
echo 服务已启动，访问 http://localhost:8080
pause
```

---

## 核心代码示例

### 后端 main.py（简化版核心）

```python
from fastapi import FastAPI, Form, File, UploadFile, HTTPException, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import sqlite3
import bcrypt
import jwt
import httpx
import uuid
import shutil
import os
from datetime import datetime, timedelta
from typing import Optional

# 配置
SECRET_KEY = "your-secret-key-change-in-production"
DATABASE = "database.db"
STATIC_DIR = "static/images"
os.makedirs(STATIC_DIR, exist_ok=True)

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"])
app.mount("/static", StaticFiles(directory="static"), name="static")

# ============ 数据库 ============
def init_db():
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
    )''')
    c.execute('''CREATE TABLE IF NOT EXISTS images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        generation_type TEXT,
        prompt TEXT,
        image_path TEXT
    )''')
    conn.commit()
    conn.close()

init_db()

# ============ 认证 ============
def get_user(username: str):
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute("SELECT * FROM users WHERE username=?", (username,))
    user = c.fetchone()
    conn.close()
    return user

def create_token(username: str):
    return jwt.encode({"sub": username, "exp": datetime.utcnow() + timedelta(days=7)}, SECRET_KEY, algorithm="HS256")

def get_current_user(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return payload.get("sub")
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============ 豆包 API ============
ARK_API_KEY = "your-api-key"
ARK_ENDPOINT = "your-endpoint"

async def call_doubao_text2image(prompt: str):
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            "https://ark.cn-beijing.volces.com/api/v3/images/generations",
            headers={"Authorization": f"Bearer {ARK_API_KEY}"},
            json={"model": ARK_ENDPOINT, "prompt": prompt, "size": "2K"},
            timeout=60.0
        )
        return resp.json()["data"][0]["url"]

async def call_doubao_image2image(prompt: str, image_base64: str):
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            "https://ark.cn-beijing.volces.com/api/v3/images/generations",
            headers={"Authorization": f"Bearer {ARK_API_KEY}"},
            json={"model": ARK_ENDPOINT, "prompt": prompt, "image": image_base64, "size": "2K"},
            timeout=60.0
        )
        return resp.json()["data"][0]["url"]

# ============ API 路由 ============
@app.post("/api/register")
def register(username: str = Form(...), password: str = Form(...)):
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt())
    conn = sqlite3.connect(DATABASE)
    try:
        conn.execute("INSERT INTO users (username, password_hash) VALUES (?, ?)", 
                     (username, hashed))
        conn.commit()
        return {"message": "registered"}
    except sqlite3.IntegrityError:
        raise HTTPException(400, "Username exists")
    finally:
        conn.close()

@app.post("/api/login")
def login(username: str = Form(...), password: str = Form(...)):
    user = get_user(username)
    if not user or not bcrypt.checkpw(password.encode(), user[2]):
        raise HTTPException(401, "Invalid credentials")
    return {"token": create_token(username)}

@app.post("/api/generate/text")
async def generate_text(prompt: str = Form(...), token: str = Form(...)):
    username = get_current_user(token)
    user = get_user(username)
    
    # 调用豆包
    image_url = await call_doubao_text2image(prompt)
    
    # 下载保存
    filename = f"{uuid.uuid4()}.png"
    filepath = os.path.join(STATIC_DIR, filename)
    async with httpx.AsyncClient() as client:
        resp = await client.get(image_url)
        with open(filepath, "wb") as f:
            f.write(resp.content)
    
    # 存数据库
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute("INSERT INTO images (user_id, generation_type, prompt, image_path) VALUES (?, ?, ?, ?)",
              (user[0], "text2image", prompt, f"/static/images/{filename}"))
    conn.commit()
    conn.close()
    
    return {"image_url": f"/static/images/{filename}"}

@app.post("/api/generate/image")
async def generate_image(prompt: str = Form(...), image: UploadFile = File(...), token: str = Form(...)):
    username = get_current_user(token)
    user = get_user(username)
    
    # 读取上传的图片转 base64
    content = await image.read()
    import base64
    base64_str = f"data:{image.content_type};base64,{base64.b64encode(content).decode()}"
    
    # 调用豆包
    image_url = await call_doubao_image2image(prompt, base64_str)
    
    # 下载保存
    filename = f"{uuid.uuid4()}.png"
    filepath = os.path.join(STATIC_DIR, filename)
    async with httpx.AsyncClient() as client:
        resp = await client.get(image_url)
        with open(filepath, "wb") as f:
            f.write(resp.content)
    
    # 存数据库
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute("INSERT INTO images (user_id, generation_type, prompt, image_path) VALUES (?, ?, ?, ?)",
              (user[0], "image2image", prompt, f"/static/images/{filename}"))
    conn.commit()
    conn.close()
    
    return {"image_url": f"/static/images/{filename}"}

@app.get("/api/history")
def get_history(token: str):
    username = get_current_user(token)
    user = get_user(username)
    
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute("SELECT id, generation_type, prompt, image_path, created_at FROM images WHERE user_id=? ORDER BY created_at DESC",
              (user[0],))
    rows = c.fetchall()
    conn.close()
    
    return {"images": [{"id": r[0], "type": r[1], "prompt": r[2], "url": r[3], "created_at": r[4]} for r in rows]}

@app.delete("/api/images/{image_id}")
def delete_image(image_id: int, token: str):
    username = get_current_user(token)
    user = get_user(username)
    
    conn = sqlite3.connect(DATABASE)
    c = conn.cursor()
    c.execute("SELECT image_path FROM images WHERE id=? AND user_id=?", (image_id, user[0]))
    row = c.fetchone()
    if row:
        # 删除文件
        filepath = row[0].replace("/static/", "static/")
        if os.path.exists(filepath):
            os.remove(filepath)
        # 删除记录
        c.execute("DELETE FROM images WHERE id=?", (image_id,))
        conn.commit()
    conn.close()
    return {"message": "deleted"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

---

## 检查清单（完成标准）

### 必须完成（MVP）

- [ ] 用户注册/登录（JWT）
- [ ] 文生图（输入文字 → 显示图片）
- [ ] 图生图（上传图片 → 风格转换）
- [ ] 历史记录（当前用户的所有生成记录）
- [ ] 图片删除（从列表中删除）

### 可选优化（有时间再做）

- [ ] 简单的 CSS 美化
- [ ] 生成时的 Loading 动画
- [ ] 图片预览放大
- [ ] 错误提示优化

---

## 应急方案（时间不够时）

如果某个功能卡住超过 30 分钟：

1. **豆包 API 调不通** → 用 Mock 数据返回固定图片 URL，先跑通流程
2. **图片上传有问题** → 先只做文生图，图生图用 URL 输入
3. **前端样式太丑** → 直接用 Element Plus 组件，不自定义样式
4. **登录做不完** → 去掉登录，做成单用户版（所有人在同一账号）

**底线目标：** 能在页面上输入文字，点击按钮，看到生成的图片。其他都是锦上添花。

---

## 总结

这个精简版计划书的核心是：**砍掉一切非必需的功能，只做能跑通的最小闭环**。

- 从 4 个容器（PG + Redis + MinIO + Backend） → 1 个 Python 进程
- 从 10+ 页面 → 3 个页面
- 从 15 天 → 1 个下午

这样你就能在一个下午展示一个**完整可用**的 AI 图片生成平台，而不是一个半成品。

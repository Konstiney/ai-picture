#!/bin/bash

# 本地开发启动脚本
# 基础设施在 Docker 中运行，前后端在本地运行

echo "========================================="
echo "AI Image Studio - 本地开发模式"
echo "========================================="
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查 Docker 是否运行
if ! docker info > /dev/null 2>&1; then
    echo -e "${YELLOW}错误: Docker 未运行，请先启动 Docker${NC}"
    exit 1
fi

echo -e "${GREEN}1. 启动基础设施服务 (Docker)...${NC}"
docker-compose -f docker-compose.infra.yml up -d

echo ""
echo "等待服务就绪..."
sleep 5

# 检查服务状态
echo ""
echo -e "${GREEN}服务状态检查:${NC}"
docker-compose -f docker-compose.infra.yml ps

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}基础设施已启动!${NC}"
echo ""
echo "  PostgreSQL: localhost:5432"
echo "  Redis:      localhost:6379"
echo "  MinIO API:  localhost:9000"
echo "  MinIO 控制台: http://localhost:9001"
echo ""
echo -e "${YELLOW}接下来请手动启动后端和前端:${NC}"
echo ""
echo "  终端1 - 启动后端:"
echo "    cd backend"
echo "    cp .env.local .env"
echo "    pip install -r requirements.txt"
echo "    uvicorn app.main:app --reload --port 8000"
echo ""
echo "  终端2 - 启动前端:"
echo "    cd frontend"
echo "    npm install"
echo "    npm run dev"
echo ""
echo -e "${GREEN}=========================================${NC}"
echo ""
echo -e "${YELLOW}停止基础设施:${NC} docker-compose -f docker-compose.infra.yml down"

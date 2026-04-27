@echo off
chcp 65001 >nul

echo =========================================
echo AI Image Studio - 本地开发模式
echo =========================================
echo.

:: 检查 Docker 是否运行
docker info >nul 2>&1
if errorlevel 1 (
    echo 错误: Docker 未运行，请先启动 Docker
    exit /b 1
)

echo 1. 启动基础设施服务 (Docker)...
docker-compose -f docker-compose.infra.yml up -d

echo.
echo 等待服务就绪...
timeout /t 5 /nobreak >nul

:: 检查服务状态
echo.
echo 服务状态检查:
docker-compose -f docker-compose.infra.yml ps

echo.
echo =========================================
echo 基础设施已启动!
echo.
echo   PostgreSQL: localhost:5432
echo   Redis:      localhost:6379
echo   MinIO API:  localhost:9000
echo   MinIO 控制台: http://localhost:9001
echo.
echo 接下来请手动启动后端和前端:
echo.
echo   终端1 - 启动后端:
echo     cd backend
echo     copy .env.local .env
echo     pip install -r requirements.txt
echo     uvicorn app.main:app --reload --port 8000
echo.
echo   终端2 - 启动前端:
echo     cd frontend
echo     npm install
echo     npm run dev
echo.
echo =========================================
echo.
echo 停止基础设施: docker-compose -f docker-compose.infra.yml down
pause

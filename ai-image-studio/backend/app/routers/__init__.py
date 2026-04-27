from fastapi import APIRouter

api_router = APIRouter()

from app.routers import auth, generate, images, analyze

api_router.include_router(auth.router, prefix="/auth", tags=["认证"])
api_router.include_router(generate.router, prefix="/generate", tags=["生成"])
api_router.include_router(images.router, prefix="/images", tags=["图片"])
api_router.include_router(analyze.router, prefix="/analyze", tags=["分析"])

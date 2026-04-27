from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # App
    APP_NAME: str = "AI Image Studio"
    DEBUG: bool = False

    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/ai_image_db"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # MinIO
    MINIO_ENDPOINT: str = "localhost:9000"
    MINIO_ACCESS_KEY: str = "minioadmin"
    MINIO_SECRET_KEY: str = "minioadmin"
    MINIO_BUCKET: str = "ai-images"
    MINIO_SECURE: bool = False
    # MinIO 外部访问地址（用于生成前端可访问的 URL）
    MINIO_EXTERNAL_ENDPOINT: str = "localhost:9000"
    MINIO_EXTERNAL_SECURE: bool = False

    # Doubao API
    ARK_API_KEY: str = ""
    ARK_IMAGE_ENDPOINT: str = ""
    ARK_BASE_URL: str = "https://ark.cn-beijing.volces.com/api/v3"
    # 视觉分析模型（反推提示词用）
    # 优先使用 ARK_VISION_ENDPOINT (ep-xxxxxx)，如果没有则使用 ARK_VISION_MODEL
    ARK_VISION_ENDPOINT: str = ""
    ARK_VISION_MODEL: str = "doubao-1.5-thinking-vision-pro"

    # JWT
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_DAYS: int = 7

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

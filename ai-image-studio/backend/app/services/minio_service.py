from minio import Minio
from minio.error import S3Error
from datetime import timedelta
import uuid
from io import BytesIO
from app.config import settings
import logging

logger = logging.getLogger(__name__)

logger = logging.getLogger(__name__)


class MinIOService:
    def __init__(self):
        self.client = Minio(
            settings.MINIO_ENDPOINT,
            access_key=settings.MINIO_ACCESS_KEY,
            secret_key=settings.MINIO_SECRET_KEY,
            secure=settings.MINIO_SECURE
        )
        self.bucket_name = settings.MINIO_BUCKET
        self._ensure_bucket()

    def _ensure_bucket(self):
        """确保 bucket 存在"""
        try:
            if not self.client.bucket_exists(self.bucket_name):
                self.client.make_bucket(self.bucket_name)
                logger.info(f"Created bucket: {self.bucket_name}")
        except S3Error as e:
            logger.error(f"Error ensuring bucket: {e}")
            raise

    async def upload(self, file_data: bytes, prefix: str, content_type: str = "image/jpeg") -> str:
        """上传文件到 MinIO"""
        object_name = f"{prefix}/{uuid.uuid4()}.jpg"

        try:
            self.client.put_object(
                self.bucket_name,
                object_name,
                BytesIO(file_data),
                length=len(file_data),
                content_type=content_type
            )
            logger.info(f"Uploaded file: {object_name}")
            return object_name
        except S3Error as e:
            logger.error(f"Error uploading file: {e}")
            raise

    def get_presigned_url(self, object_name: str, expires: int = 3600) -> str:
        """获取预签名下载链接 - 使用 nginx 代理路径"""
        try:
            # 使用 nginx 代理路径 /images/object
            # nginx 会将 /images/object 代理到 http://minio:9000/ai-images/object
            return f"/images/{object_name}"
        except S3Error as e:
            logger.error(f"Error generating presigned URL: {e}")
            raise

    async def delete(self, object_name: str):
        """删除文件"""
        try:
            self.client.remove_object(self.bucket_name, object_name)
            logger.info(f"Deleted file: {object_name}")
        except S3Error as e:
            logger.error(f"Error deleting file: {e}")
            raise


# 全局实例
minio_service = MinIOService()

from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from fastapi import HTTPException, status
from app.models.image import Image
from app.services.minio_service import minio_service
from app.utils.image_processor import generate_thumbnail, get_image_info
import httpx
import logging

logger = logging.getLogger(__name__)


class ImageService:
    def __init__(self, db: Session):
        self.db = db

    async def create_image(
        self,
        user_id: int,
        prompt: str,
        generation_type: str,
        original_key: str,
        thumbnail_key: Optional[str] = None,
        width: Optional[int] = None,
        height: Optional[int] = None,
        file_size: Optional[int] = None
    ) -> Image:
        """创建图片记录"""
        image = Image(
            user_id=user_id,
            prompt=prompt,
            generation_type=generation_type,
            original_key=original_key,
            thumbnail_key=thumbnail_key,
            width=width,
            height=height,
            file_size=file_size
        )

        self.db.add(image)
        self.db.commit()
        self.db.refresh(image)

        return image

    def get_user_images(self, user_id: int, skip: int = 0, limit: int = 50, favorite_only: bool = False) -> List[Image]:
        """获取用户的图片列表"""
        query = self.db.query(Image).filter(Image.user_id == user_id)

        if favorite_only:
            query = query.filter(Image.is_favorite == True)

        return query.order_by(desc(Image.created_at)).offset(skip).limit(limit).all()

    def get_image(self, image_id: int, user_id: int) -> Optional[Image]:
        """获取单张图片"""
        return self.db.query(Image).filter(
            Image.id == image_id,
            Image.user_id == user_id
        ).first()

    def toggle_favorite(self, image_id: int, user_id: int) -> dict:
        """切换图片收藏状态"""
        image = self.get_image(image_id, user_id)

        if not image:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="图片不存在"
            )

        # 切换收藏状态
        image.is_favorite = not image.is_favorite
        self.db.commit()

        return {
            "message": "收藏状态已更新",
            "is_favorite": image.is_favorite,
            "image_id": image_id
        }

    async def delete_image(self, image_id: int, user_id: int):
        """删除图片"""
        image = self.get_image(image_id, user_id)

        if not image:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="图片不存在"
            )

        # 删除 MinIO 中的文件
        try:
            await minio_service.delete(image.original_key)
            if image.thumbnail_key:
                await minio_service.delete(image.thumbnail_key)
        except Exception as e:
            logger.error(f"Error deleting files from MinIO: {e}")
            # 继续删除数据库记录

        # 删除数据库记录
        self.db.delete(image)
        self.db.commit()

        return {"message": "图片已删除"}

    async def batch_delete_images(self, image_ids: List[int], user_id: int) -> dict:
        """批量删除图片"""
        deleted_count = 0
        failed_ids = []

        for image_id in image_ids:
            try:
                image = self.get_image(image_id, user_id)
                if not image:
                    failed_ids.append(image_id)
                    continue

                # 删除 MinIO 中的文件
                try:
                    await minio_service.delete(image.original_key)
                    if image.thumbnail_key:
                        await minio_service.delete(image.thumbnail_key)
                except Exception as e:
                    logger.error(f"Error deleting files from MinIO for image {image_id}: {e}")

                # 删除数据库记录
                self.db.delete(image)
                deleted_count += 1
            except Exception as e:
                logger.error(f"Error deleting image {image_id}: {e}")
                failed_ids.append(image_id)

        self.db.commit()

        return {
            "message": f"成功删除 {deleted_count} 张图片",
            "deleted_count": deleted_count,
            "failed_count": len(failed_ids),
            "failed_ids": failed_ids
        }

    async def process_and_upload_image(
        self,
        image_data: bytes,
        generate_thumb: bool = True
    ) -> dict:
        """处理并上传图片"""
        # 获取图片信息
        info = get_image_info(image_data)

        # 上传原图
        original_key = await minio_service.upload(
            image_data,
            prefix="original",
            content_type="image/jpeg"
        )

        # 生成并上传缩略图
        thumbnail_key = None
        if generate_thumb:
            try:
                thumb_data = await generate_thumbnail(image_data, size=(256, 256))
                thumbnail_key = await minio_service.upload(
                    thumb_data,
                    prefix="thumbnail",
                    content_type="image/jpeg"
                )
            except Exception as e:
                logger.error(f"Error generating thumbnail: {e}")

        return {
            "original_key": original_key,
            "thumbnail_key": thumbnail_key,
            "width": info.get("width"),
            "height": info.get("height"),
            "file_size": len(image_data)
        }

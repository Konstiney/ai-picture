from fastapi import APIRouter, Depends, Query, status, Body, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timedelta
from pydantic import BaseModel

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.models.image import Image
from app.services.image_service import ImageService
from app.services.minio_service import minio_service

router = APIRouter()


class BatchDeleteRequest(BaseModel):
    image_ids: List[int]


@router.get("")
async def get_images(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    favorite_only: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取图片列表"""
    image_service = ImageService(db)
    images = image_service.get_user_images(
        user_id=current_user.id,
        skip=skip,
        limit=limit,
        favorite_only=favorite_only
    )

    return {
        "images": [
            img.to_dict(include_urls=True, minio_service=minio_service)
            for img in images
        ],
        "total": len(images)
    }


@router.get("/{image_id}")
async def get_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取单张图片详情"""
    image_service = ImageService(db)
    image = image_service.get_image(image_id, current_user.id)

    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="图片不存在"
        )

    return {
        "image": image.to_dict(include_urls=True, minio_service=minio_service)
    }


@router.delete("/{image_id}")
async def delete_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """删除图片"""
    image_service = ImageService(db)
    result = await image_service.delete_image(image_id, current_user.id)
    return result


@router.post("/batch/delete")
async def batch_delete_images(
    request: BatchDeleteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """批量删除图片"""
    image_service = ImageService(db)
    result = await image_service.batch_delete_images(
        request.image_ids,
        current_user.id
    )
    return result


@router.post("/{image_id}/favorite")
async def toggle_favorite(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """切换图片收藏状态"""
    image_service = ImageService(db)
    result = image_service.toggle_favorite(image_id, current_user.id)
    return result


@router.get("/{image_id}/download")
async def get_download_url(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取图片下载链接"""
    image_service = ImageService(db)
    image = image_service.get_image(image_id, current_user.id)

    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="图片不存在"
        )

    # 生成预签名下载链接（24小时有效）
    download_url = minio_service.get_presigned_url(
        image.original_key,
        expires=86400
    )

    return {
        "download_url": download_url,
        "filename": f"image_{image_id}.jpg"
    }


@router.get("/stats/summary")
async def get_stats_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取用户图片统计摘要"""
    # 总图片数
    total_images = db.query(func.count(Image.id)).filter(
        Image.user_id == current_user.id
    ).scalar()

    # 本月图片数
    now = datetime.now()
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    month_images = db.query(func.count(Image.id)).filter(
        Image.user_id == current_user.id,
        Image.created_at >= month_start
    ).scalar()

    # 本周图片数
    week_start = now - timedelta(days=now.weekday())
    week_start = week_start.replace(hour=0, minute=0, second=0, microsecond=0)
    week_images = db.query(func.count(Image.id)).filter(
        Image.user_id == current_user.id,
        Image.created_at >= week_start
    ).scalar()

    # 今日图片数
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    today_images = db.query(func.count(Image.id)).filter(
        Image.user_id == current_user.id,
        Image.created_at >= today_start
    ).scalar()

    # 文生图 vs 图生图统计
    text2image_count = db.query(func.count(Image.id)).filter(
        Image.user_id == current_user.id,
        Image.generation_type == "text2image"
    ).scalar()

    image2image_count = db.query(func.count(Image.id)).filter(
        Image.user_id == current_user.id,
        Image.generation_type == "image2image"
    ).scalar()

    # 计算使用天数（从第一张图片算起）
    first_image = db.query(Image).filter(
        Image.user_id == current_user.id
    ).order_by(Image.created_at).first()

    usage_days = 0
    if first_image and first_image.created_at:
        usage_days = (now - first_image.created_at.replace(tzinfo=None)).days + 1

    return {
        "total_images": total_images,
        "month_images": month_images,
        "week_images": week_images,
        "today_images": today_images,
        "text2image_count": text2image_count,
        "image2image_count": image2image_count,
        "usage_days": usage_days
    }

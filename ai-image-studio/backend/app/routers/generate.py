from fastapi import APIRouter, Depends, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.services.doubao_service import doubao_service
from app.services.image_service import ImageService
from app.services.minio_service import minio_service

router = APIRouter()


@router.post("/text", status_code=status.HTTP_201_CREATED)
async def generate_text_to_image(
    prompt: str = Form(..., description="图片描述"),
    size: str = Form(default="2K", description="图片尺寸"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """文生图

    根据文字描述生成图片
    """
    image_service = ImageService(db)

    try:
        # 1. 调用豆包 API 生成图片
        result = await doubao_service.text_to_image(
            prompt=prompt,
            size=size
        )

        # 2. 下载图片
        image_data = await doubao_service.download_image(result["url"])

        # 3. 处理并上传图片
        upload_result = await image_service.process_and_upload_image(
            image_data,
            generate_thumb=True
        )

        # 4. 保存数据库记录
        image = await image_service.create_image(
            user_id=current_user.id,
            prompt=prompt,
            generation_type="text2image",
            original_key=upload_result["original_key"],
            thumbnail_key=upload_result["thumbnail_key"],
            width=upload_result["width"],
            height=upload_result["height"],
            file_size=upload_result["file_size"]
        )

        # 5. 返回结果
        return {
            "message": "图片生成成功",
            "image": image.to_dict(
                include_urls=True,
                minio_service=minio_service
            )
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"图片生成失败: {str(e)}"
        )


@router.post("/image", status_code=status.HTTP_201_CREATED)
async def generate_image_to_image(
    prompt: str = Form(..., description="风格描述"),
    image: UploadFile = File(..., description="参考图片"),
    size: str = Form(default="2K", description="输出尺寸"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """图生图

    基于参考图片进行风格转换
    """
    image_service = ImageService(db)

    try:
        # 1. 读取上传的图片
        image_content = await image.read()

        # 2. 调用豆包 API 生成图片
        result = await doubao_service.image_to_image(
            prompt=prompt,
            image=image_content,
            size=size
        )

        # 3. 下载生成的图片
        generated_image_data = await doubao_service.download_image(result["url"])

        # 4. 处理并上传图片
        upload_result = await image_service.process_and_upload_image(
            generated_image_data,
            generate_thumb=True
        )

        # 5. 保存数据库记录
        db_image = await image_service.create_image(
            user_id=current_user.id,
            prompt=prompt,
            generation_type="image2image",
            original_key=upload_result["original_key"],
            thumbnail_key=upload_result["thumbnail_key"],
            width=upload_result["width"],
            height=upload_result["height"],
            file_size=upload_result["file_size"]
        )

        # 6. 返回结果
        return {
            "message": "图片生成成功",
            "image": db_image.to_dict(
                include_urls=True,
                minio_service=minio_service
            )
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"图片生成失败: {str(e)}"
        )


from fastapi import HTTPException
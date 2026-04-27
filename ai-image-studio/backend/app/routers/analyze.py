from fastapi import APIRouter, UploadFile, File, status, HTTPException
from sqlalchemy.orm import Session
from fastapi import Depends

from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.services.doubao_service import doubao_service

router = APIRouter()


@router.post("/image", status_code=status.HTTP_200_OK)
async def analyze_image_to_prompt(
    image: UploadFile = File(..., description="要分析的图片"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """图片反推提示词

    分析图片内容并生成AI绘画提示词
    """
    try:
        # 1. 读取上传的图片
        image_content = await image.read()

        # 2. 检查文件大小（限制10MB）
        if len(image_content) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="图片大小不能超过10MB"
            )

        # 3. 检查文件类型
        allowed_types = {"image/jpeg", "image/png", "image/jpg", "image/webp"}
        if image.content_type not in allowed_types:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"不支持的图片格式: {image.content_type}，请上传 JPG/PNG/WebP 格式"
            )

        # 4. 调用豆包视觉模型分析图片
        prompt = await doubao_service.analyze_image(image_content)

        # 5. 返回结果
        return {
            "message": "图片分析成功",
            "prompt": prompt,
            "filename": image.filename
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"图片分析失败: {str(e)}"
        )


@router.post("/url", status_code=status.HTTP_200_OK)
async def analyze_image_url_to_prompt(
    image_url: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """通过URL反推提示词

    分析图片URL并生成AI绘画提示词
    """
    try:
        # 1. 调用豆包视觉模型分析图片
        prompt = await doubao_service.analyze_image(image_url)

        # 2. 返回结果
        return {
            "message": "图片分析成功",
            "prompt": prompt,
            "image_url": image_url
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"图片分析失败: {str(e)}"
        )

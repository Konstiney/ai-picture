from PIL import Image
from io import BytesIO
from typing import Tuple


async def generate_thumbnail(image_data: bytes, size: Tuple[int, int] = (256, 256)) -> bytes:
    """生成缩略图"""
    img = Image.open(BytesIO(image_data))
    img.thumbnail(size, Image.Resampling.LANCZOS)

    # 转换为 RGB 如果是 RGBA
    if img.mode == 'RGBA':
        background = Image.new('RGB', img.size, (255, 255, 255))
        background.paste(img, mask=img.split()[3])
        img = background
    elif img.mode != 'RGB':
        img = img.convert('RGB')

    output = BytesIO()
    img.save(output, format="JPEG", quality=85)
    return output.getvalue()


def get_image_info(image_data: bytes) -> dict:
    """获取图片信息"""
    img = Image.open(BytesIO(image_data))
    return {
        "width": img.width,
        "height": img.height,
        "format": img.format,
        "mode": img.mode,
    }

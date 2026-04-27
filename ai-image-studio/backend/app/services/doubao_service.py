import httpx
import base64
import logging
from typing import Optional, Union
from app.config import settings

logger = logging.getLogger(__name__)


class DoubaoService:
    def __init__(self):
        self.api_key = settings.ARK_API_KEY
        self.model = settings.ARK_IMAGE_ENDPOINT
        self.base_url = settings.ARK_BASE_URL

    async def text_to_image(
        self,
        prompt: str,
        size: str = "2K",
        output_format: str = "png",
        watermark: bool = False
    ) -> dict:
        """文生图"""
        if not self.api_key or not self.model:
            raise ValueError("ARK_API_KEY and ARK_IMAGE_ENDPOINT must be set")

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        # 转换尺寸格式
        size_map = {
            "1K": "1024x1024",
            "2K": "1440x1440",
            "4K": "2048x2048"
        }
        size_value = size_map.get(size, "1024x1024")

        # 豆包 API 请求格式
        payload = {
            "model": self.model,
            "prompt": prompt
        }

        # 根据豆包文档，某些模型需要特定的尺寸参数
        # 尝试不同的参数格式
        logger.info(f"Calling Doubao API - Model: {self.model}, Prompt: {prompt[:50]}...")

        async with httpx.AsyncClient() as client:
            try:
                # 尝试调用 API
                response = await client.post(
                    f"{self.base_url}/images/generations",
                    headers=headers,
                    json=payload,
                    timeout=120.0
                )

                logger.info(f"Response status: {response.status_code}")

                if response.status_code != 200:
                    error_text = response.text
                    logger.error(f"API Error: {error_text}")
                    raise Exception(f"豆包 API 错误: {error_text}")

                data = response.json()
                logger.info(f"API Response: {data}")

                # 解析响应
                if "data" in data and len(data["data"]) > 0:
                    image_data = data["data"][0]

                    # 检查是否有 base64 数据
                    if "b64_json" in image_data:
                        return {
                            "b64_json": image_data["b64_json"],
                            "url": None,
                            "width": int(size_value.split("x")[0]),
                            "height": int(size_value.split("x")[1])
                        }
                    # 检查是否有 URL
                    elif "url" in image_data:
                        return {
                            "url": image_data["url"],
                            "b64_json": None,
                            "width": int(size_value.split("x")[0]),
                            "height": int(size_value.split("x")[1])
                        }
                    else:
                        raise Exception(f"未知响应格式: {image_data}")
                else:
                    raise Exception(f"响应中没有图片数据: {data}")

            except httpx.HTTPStatusError as e:
                logger.error(f"HTTP error: {e.response.text}")
                raise Exception(f"豆包 API 错误: {e.response.text}")
            except Exception as e:
                logger.error(f"Error calling Doubao API: {e}")
                raise

    async def image_to_image(
        self,
        prompt: str,
        image: Union[str, bytes],
        size: str = "2K",
        output_format: str = "png",
        watermark: bool = False
    ) -> dict:
        """图生图"""
        if not self.api_key or not self.model:
            raise ValueError("ARK_API_KEY and ARK_IMAGE_ENDPOINT must be set")

        # 处理图片输入
        if isinstance(image, str):
            if image.startswith("http"):
                async with httpx.AsyncClient() as client:
                    response = await client.get(image, timeout=30.0)
                    response.raise_for_status()
                    image_data = response.content
            else:
                with open(image, "rb") as f:
                    image_data = f.read()
        else:
            image_data = image

        # 转 base64
        base64_image = base64.b64encode(image_data).decode("utf-8")
        image_url = f"data:image/jpeg;base64,{base64_image}"

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        size_map = {
            "1K": "1024x1024",
            "2K": "1440x1440",
            "4K": "2048x2048"
        }
        size_value = size_map.get(size, "1024x1024")

        payload = {
            "model": self.model,
            "prompt": prompt,
            "image": image_url
        }

        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/images/generations",
                    headers=headers,
                    json=payload,
                    timeout=120.0
                )
                response.raise_for_status()
                data = response.json()

                if "data" in data and len(data["data"]) > 0:
                    image_data = data["data"][0]
                    if "url" in image_data:
                        return {
                            "url": image_data["url"],
                            "width": int(size_value.split("x")[0]),
                            "height": int(size_value.split("x")[1])
                        }
                    elif "b64_json" in image_data:
                        return {
                            "b64_json": image_data["b64_json"],
                            "url": None,
                            "width": int(size_value.split("x")[0]),
                            "height": int(size_value.split("x")[1])
                        }
                raise Exception(f"No image data in response: {data}")

            except httpx.HTTPStatusError as e:
                logger.error(f"HTTP error: {e.response.text}")
                raise Exception(f"豆包 API 错误: {e.response.text}")
            except Exception as e:
                logger.error(f"Error calling Doubao API: {e}")
                raise

    async def download_image(self, image_url: str) -> bytes:
        """下载图片"""
        async with httpx.AsyncClient() as client:
            response = await client.get(image_url, timeout=30.0)
            response.raise_for_status()
            return response.content

    async def analyze_image(self, image: Union[str, bytes]) -> str:
        """分析图片并生成提示词（反推）

        使用豆包视觉模型分析图片内容并生成详细描述
        """
        if not self.api_key:
            raise ValueError("ARK_API_KEY must be set")

        # 处理图片输入
        if isinstance(image, str):
            if image.startswith("http"):
                async with httpx.AsyncClient() as client:
                    response = await client.get(image, timeout=30.0)
                    response.raise_for_status()
                    image_data = response.content
            else:
                with open(image, "rb") as f:
                    image_data = f.read()
        else:
            image_data = image

        # 转 base64
        base64_image = base64.b64encode(image_data).decode("utf-8")

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        # 使用豆包视觉模型分析图片
        # 优先使用 ARK_VISION_ENDPOINT (ep-xxxxxx)，如果没有则使用 ARK_VISION_MODEL
        vision_model = getattr(settings, 'ARK_VISION_ENDPOINT', '') or getattr(settings, 'ARK_VISION_MODEL', 'doubao-1.5-thinking-vision-pro')
        logger.info(f"Using vision model: {vision_model}")
        payload = {
            "model": vision_model,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": "请详细描述这张图片的内容，包括：主体、场景、风格、色彩、构图、光影效果等。用中文回答，适合作为AI绘画的提示词。"
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{base64_image}"
                            }
                        }
                    ]
                }
            ],
            "max_tokens": 1000
        }

        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=60.0
                )

                logger.info(f"Vision API Response status: {response.status_code}")

                if response.status_code != 200:
                    error_text = response.text
                    logger.error(f"Vision API Error: {error_text}")
                    raise Exception(f"视觉分析 API 错误: {error_text}")

                data = response.json()
                logger.info(f"Vision API Response: {data}")

                # 解析响应
                if "choices" in data and len(data["choices"]) > 0:
                    message = data["choices"][0].get("message", {})
                    content = message.get("content", "")
                    return content.strip()
                else:
                    raise Exception(f"响应格式错误: {data}")

            except httpx.HTTPStatusError as e:
                logger.error(f"HTTP error: {e.response.text}")
                raise Exception(f"视觉分析 API 错误: {e.response.text}")
            except Exception as e:
                logger.error(f"Error calling Vision API: {e}")
                raise


# 全局实例
doubao_service = DoubaoService()

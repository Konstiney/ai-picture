# 豆包图片生成 API 文档

> 来源：火山引擎官方文档 - Seedream 5.0 lite API 参考
> 文档地址：https://www.volcengine.com/docs/82379/1541523
> 更新时间：2026.04.02

---

## 接口概述

**请求地址**
```
POST https://ark.cn-beijing.volces.com/api/v3/images/generations
```

**鉴权方式**
- 仅支持 API Key 鉴权
- 在 [获取 API Key](https://console.volcengine.com/ark/) 页面获取长效 API Key

**请求头**
```
Content-Type: application/json
Authorization: Bearer {ARK_API_KEY}
```

---

## 模型能力说明

### doubao-seedream-5.0-lite / 4.5 / 4.0

**组图功能**（需配置 `sequential_image_generation` 为 `auto`）：
- 文生组图：根据文本提示词生成一组内容关联的图片（最多15张）
- 单图生组图：根据单张参考图+文本提示词生成组图（最多14张）
- 多图生组图：根据多张参考图（2-14张）+文本提示词生成组图（输入+生成≤15张）

**单图功能**（配置 `sequential_image_generation` 为 `disabled`）：
- 文生图：根据文本提示词生成单张图片
- 单图生图：根据单张参考图+文本提示词生成单张图片
- 多图生图：根据多张参考图（2-14张）+文本提示词生成单张图片

### doubao-seedream-3.0-t2i

仅支持文生图功能，根据文本提示词生成单张图片。

---

## 请求参数

### 请求体参数

| 参数名 | 类型 | 必填 | 默认值 | 适用模型 | 说明 |
|--------|------|------|--------|----------|------|
| `model` | string | ✅ | - | 全部 | 模型 ID 或推理接入点 Endpoint ID |
| `prompt` | string | ✅ | - | 全部 | 生成图像的提示词。建议不超过300个汉字或600个英文单词 |
| `image` | string/array | - | - | 5.0/4.5/4.0 | 输入的图片信息，支持 URL 或 Base64。支持单图或多图（最多14张） |
| `size` | string | - | 见说明 | 全部 | 生成图像的尺寸，支持分辨率（2K/4K）或像素值（宽x高） |
| `seed` | integer | - | -1 | 3.0-t2i | 随机数种子，取值范围 [-1, 2147483647] |
| `sequential_image_generation` | string | - | disabled | 5.0/4.5/4.0 | 组图开关：`auto`（自动组图）/ `disabled`（单图） |
| `sequential_image_generation_options` | object | - | - | 5.0/4.5/4.0 | 组图配置，仅当组图开关为 auto 时生效 |
| `stream` | boolean | - | false | 5.0/4.5/4.0 | 是否开启流式输出 |
| `guidance_scale` | float | - | 2.5 | 3.0-t2i | 文本权重，取值范围 [1, 10]，值越大与提示词相关性越强 |
| `output_format` | string | - | jpeg | 5.0-lite | 输出格式：`png` / `jpeg` |
| `response_format` | string | - | url | 全部 | 返回格式：`url` / `b64_json` |
| `watermark` | boolean | - | true | 全部 | 是否添加"AI生成"水印 |
| `tools` | array | - | - | 5.0-lite | 配置联网搜索等工具 |
| `optimize_prompt_options` | object | - | - | 5.0/4.5/4.0 | 提示词优化配置 |

### size 参数详细说明

**doubao-seedream-5.0-lite / 4.5 / 4.0**

方式1 - 指定分辨率：
- 可选值：`2K`、`4K`
- 需在 prompt 中描述宽高比或图片用途

方式2 - 指定像素值：
- 默认值：`2048x2048`
- 总像素范围：`[3686400, 16777216]`（即 2560x1440 到 4096x4096）
- 宽高比范围：`[1/16, 16]`

**推荐像素值：**

| 分辨率 | 宽高比 | 像素值 |
|--------|--------|--------|
| 2K | 1:1 | 2048x2048 |
| 2K | 4:3 | 2304x1728 |
| 2K | 3:4 | 1728x2304 |
| 2K | 16:9 | 2848x1600 |
| 2K | 9:16 | 1600x2848 |
| 4K | 1:1 | 4096x4096 |
| 4K | 4:3 | 4704x3520 |
| 4K | 16:9 | 5504x3040 |

**doubao-seedream-3.0-t2i**

- 默认值：`1024x1024`
- 像素范围：`[512x512, 2048x2048]`

### image 参数说明

**格式要求：**
- 格式：jpeg、png、webp、bmp、tiff、gif（5.0/4.5/4.0 支持更多格式）
- 大小：不超过 10MB
- 总像素：不超过 6000x6000 = 36,000,000 px
- 宽高比范围：`[1/16, 16]`（5.0/4.5/4.0）或 `[1/3, 3]`（3.0-t2i）

**输入方式：**
- 图片 URL：确保 URL 可访问
- Base64 编码：格式为 `data:image/<格式>;base64,<编码>`，格式名需小写

---

## 响应参数

### 非流式响应

```json
{
    "model": "doubao-seedream-5-0-260128",
    "created": 1757321139,
    "data": [
        {
            "url": "https://...",
            "size": "3104x1312"
        }
    ],
    "usage": {
        "generated_images": 1,
        "output_tokens": 16280,
        "total_tokens": 16280
    }
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `model` | string | 使用的模型 ID |
| `created` | integer | 请求创建时间的 Unix 时间戳 |
| `data` | array | 输出图像信息数组 |
| `data[].url` | string | 图片下载链接（24小时内有效） |
| `data[].b64_json` | string | Base64 编码的图片数据 |
| `data[].size` | string | 图片像素尺寸（格式：宽x高） |
| `data[].error` | object | 单张图片生成失败的错误信息 |
| `usage.generated_images` | integer | 成功生成的图片张数 |
| `usage.output_tokens` | integer | 生成的图片 token 数量（计算逻辑：sum(图片长*图片宽)/256） |
| `usage.total_tokens` | integer | 总 token 数量 |
| `usage.tool_usage.web_search` | integer | 联网搜索调用次数 |
| `error` | object | 请求级别错误信息 |

---

## 示例代码

### 文生图示例

```bash
curl https://ark.cn-beijing.volces.com/api/v3/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -d '{
    "model": "doubao-seedream-5-0-260128",
    "prompt": "充满活力的特写编辑肖像，模特眼神犀利，头戴雕塑感帽子，色彩拼接丰富，眼部焦点锐利，景深较浅，具有Vogue杂志封面的美学风格，采用中画幅拍摄，工作室灯光效果强烈。",
    "size": "2K",
    "output_format": "png",
    "watermark": false
}'
```

**响应示例：**

```json
{
    "model": "doubao-seedream-5-0-260128",
    "created": 1757321139,
    "data": [
        {
            "url": "https://...",
            "size": "3104x1312"
        }
    ],
    "usage": {
        "generated_images": 1,
        "output_tokens": 16280,
        "total_tokens": 16280
    }
}
```

### 图生图示例

详见 [doubao-i2i.md](./doubao-i2i.md)

### 多图融合示例

```bash
curl https://ark.cn-beijing.volces.com/api/v3/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -d '{
    "model": "doubao-seedream-5-0-260128",
    "prompt": "将两张图片融合，创建一个新的场景",
    "image": [
      "https://example.com/image1.png",
      "https://example.com/image2.png"
    ],
    "size": "2K",
    "watermark": false
}'
```

---

## 提示词指南

### 有效提示词要素

| 要素 | 示例 | 说明 |
|------|------|------|
| 主体 | "一只可爱的橘猫" | 描述主要对象 |
| 场景 | "在窗台上" | 描述环境 |
| 光线 | "阳光透过窗户" | 描述光照效果 |
| 氛围 | "温暖的氛围" | 描述情感/感觉 |
| 质量 | "高清画质" | 要求输出质量 |
| 风格 | "赛博朋克风格" | 艺术风格描述 |

### 字数建议

- 建议不超过 **300个汉字** 或 **600个英文单词**
- 字数过多会导致信息分散，模型可能忽略部分细节

### 示例提示词

```
✅ 推荐格式：
"主体 + 场景 + 光线 + 氛围 + 画质 + 风格"

示例：
- "充满活力的特写编辑肖像，模特眼神犀利，头戴雕塑感帽子，色彩拼接丰富，眼部焦点锐利，景深较浅，具有Vogue杂志封面的美学风格，采用中画幅拍摄，工作室灯光效果强烈"
- "赛博朋克风格的城市夜景，霓虹灯闪烁，未来感建筑，rainy street reflections, 8k quality"
```

---

## 错误码

| HTTP 状态码 | 错误码 | 说明 | 解决方案 |
|-------------|--------|------|----------|
| 401 | `Unauthorized` | API Key 无效 | 检查 API Key 是否正确 |
| 404 | `InvalidEndpointOrModel.NotFound` | 端点不存在 | 检查 model 参数是否正确 |
| 429 | `RateLimitExceeded` | 请求频率过高 | 降低请求频率 |
| 500 | `InternalError` | 服务器内部错误 | 稍后重试 |

---

## 注意事项

1. **图片链接有效期**：生成的图片 URL 仅在 24 小时内有效，请及时下载保存
2. **推荐配置 TOS**：配置火山引擎 TOS 数据订阅功能，将推理产物自动转存到自己的 TOS 桶
3. **内容安全**：遵守平台的内容安全政策，避免生成违规内容
4. **多图生成限制**：输入的参考图数量 + 最终生成的图片数量 ≤ 15张
5. **Base64 格式**：格式为 `data:image/<格式>;base64,<编码>`，格式名必须小写

---

## 相关链接

- [火山方舟控制台](https://console.volcengine.com/ark/)
- [获取 API Key](https://console.volcengine.com/ark/)
- [图生图示例代码](./doubao-i2i.md)
- [官方文档](https://www.volcengine.com/docs/82379/1541523)

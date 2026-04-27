# 图片生成测试脚本使用说明

## 脚本功能

- `genimage.ts` - TypeScript 版本（源码）
- `genimage.js` - JavaScript 版本（可直接运行）

支持功能：
- ✅ 文生图 (Text-to-Image)
- ✅ 图生图 (Image-to-Image) - 支持本地文件自动转 Base64
- ✅ 多图融合 (Multi-Image)

## 配置步骤

### 1. 获取 API Key

确保 `.env` 文件中有 `ARK_API_KEY`：
```
ARK_API_KEY=ark-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

### 2. 创建图片生成端点

访问 [火山方舟控制台](https://console.volcengine.com/ark/)：

1. 进入「在线推理」页面
2. 点击「创建端点」
3. 选择「图片生成」模型，如：
   - `doubao-seedream-5.0-lite` (推荐)
   - `doubao-seedream-4.5`
   - `doubao-seedream-4.0`
   - `doubao-seedream-3.0-t2i`
4. 创建后复制端点 ID（格式：`ep-xxxxxxxxxxxxx`）
5. 添加到 `.env` 文件：
```
ARK_IMAGE_ENDPOINT=ep-20250115-xxxxxx
```

### 3. 运行测试

```bash
node test/genimage.js
```

## 测试内容

脚本会依次执行：
1. **文生图**：生成橘猫晒太阳的图片
2. **图生图（吉卜力风格）**：将 `puppy_kitten_fight_001.jpg` 转为吉卜力画风
3. **图生图（油画风格）**：将同一张图片转为梵高油画风格

## 输出文件

运行后会生成：
- `test/generated-image-1.png` - 文生图结果
- `test/ghibli-style-puppy-kitten.png` - 吉卜力风格
- `test/van-gogh-style-puppy-kitten.png` - 油画风格

## API 参数说明

### 图生图关键参数

```javascript
{
  model: "ep-xxxxxxxx",           // 端点ID（必需）
  prompt: "转换为吉卜力风格...",   // 风格描述
  image: "data:image/jpeg;base64,xxx",  // Base64图片或URL
  size: "2K",                     // 输出尺寸: 2K/4K 或具体像素
  output_format: "png",           // 格式: png/jpeg
  watermark: false                // 是否加水印
}
```

### 支持的图片格式

输入图片支持：`.jpg`, `.jpeg`, `.png`, `.webp`, `.bmp`, `.tiff`, `.gif`

自动检测文件类型并转换为正确的 MIME 类型。

## 错误排查

| 错误 | 原因 | 解决 |
|------|------|------|
| `未配置文生图端点ID` | 缺少 ARK_IMAGE_ENDPOINT | 在控制台创建端点并配置 |
| `InvalidEndpointOrModel.NotFound` | 端点ID错误或不存在 | 检查端点ID是否正确 |
| `图片文件不存在` | 输入路径错误 | 检查图片路径 |

## 相关文档

- [完整 API 文档](../docs/meetings/doubao-image-api.md)
- [图生图示例](../docs/meetings/doubao-i2i.md)
- [官方文档](https://www.volcengine.com/docs/82379/1541523)

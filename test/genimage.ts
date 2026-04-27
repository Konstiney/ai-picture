/**
 * 文生图/图生图脚本 - 调用豆包/火山引擎 API 生成图片
 * 基于官方文档: https://www.volcengine.com/docs/82379/1541523
 *
 * 支持功能:
 * - 文生图 (Text-to-Image)
 * - 图生图 (Image-to-Image) - 支持本地文件路径或URL
 * - 多图融合 (Multi-Image)
 */

import * as fs from 'fs';
import * as path from 'path';

// 加载 .env 文件
function loadEnv(): void {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([A-Z_]+)=(.+)$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2];
      }
    });
  }
}

loadEnv();

// API 响应类型定义
interface ImageGenerationResponse {
  model: string;
  created: number;
  data: Array<{
    url?: string;
    b64_json?: string;
    size?: string;
    error?: {
      code: string;
      message: string;
    };
  }>;
  usage: {
    generated_images: number;
    output_tokens: number;
    total_tokens: number;
  };
  error?: {
    code: string;
    message: string;
  };
}

// 请求参数
interface GenerateOptions {
  model?: string;
  size?: string;
  outputFormat?: 'png' | 'jpeg';
  watermark?: boolean;
  responseFormat?: 'url' | 'b64_json';
  sequentialImageGeneration?: 'auto' | 'disabled';
}

class ImageGenerator {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string = 'https://ark.cn-beijing.volces.com/api/v3') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  /**
   * 将本地图片文件转换为 Base64
   * @param imagePath 本地图片路径
   * @returns Base64 编码字符串 (data:image/xxx;base64,...)
   */
  imageToBase64(imagePath: string): string {
    if (!fs.existsSync(imagePath)) {
      throw new Error(`图片文件不存在: ${imagePath}`);
    }

    const imageBuffer = fs.readFileSync(imagePath);
    const ext = path.extname(imagePath).toLowerCase();

    // 根据扩展名确定 MIME 类型
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.bmp': 'image/bmp',
      '.tiff': 'image/tiff',
      '.gif': 'image/gif'
    };

    const mimeType = mimeTypes[ext] || 'image/jpeg';
    const base64 = imageBuffer.toString('base64');

    return `data:${mimeType};base64,${base64}`;
  }

  /**
   * 判断输入是本地文件路径还是URL
   */
  private isLocalPath(input: string): boolean {
    return !input.startsWith('http://') && !input.startsWith('https://') && !input.startsWith('data:');
  }

  /**
   * 处理图片输入（本地路径转为base64，URL保持不变）
   */
  private processImageInput(image: string | string[]): string | string[] {
    if (Array.isArray(image)) {
      return image.map(img => this.isLocalPath(img) ? this.imageToBase64(img) : img);
    }
    return this.isLocalPath(image) ? this.imageToBase64(image) : image;
  }

  /**
   * 文生图
   * @param prompt 图片描述提示词
   * @param options 配置选项
   * @returns 生成的图片URL
   */
  async generate(prompt: string, options: GenerateOptions = {}): Promise<string> {
    const {
      model,
      size = '2K',
      outputFormat = 'png',
      watermark = false,
      responseFormat = 'url'
    } = options;

    const endpointId = model || process.env.ARK_IMAGE_ENDPOINT;

    if (!endpointId) {
      throw new Error(
        '未配置文生图端点ID。请在 .env 文件中设置 ARK_IMAGE_ENDPOINT=ep-xxxxx\n' +
        '获取方式：访问 https://console.volcengine.com/ark/ 创建「图片生成」端点'
      );
    }

    const requestBody = {
      model: endpointId,
      prompt,
      size,
      output_format: outputFormat,
      watermark,
      response_format: responseFormat
    };

    console.log(`[请求] 端点: ${endpointId}`);
    console.log(`[请求] 提示词: ${prompt}`);
    console.log(`[请求] 尺寸: ${size}`);

    return this.sendRequest(requestBody);
  }

  /**
   * 图生图
   * @param prompt 图像修改描述
   * @param image 参考图片（本地路径或URL，支持单图或多图数组）
   * @param options 配置选项
   * @returns 生成的图片URL
   */
  async generateFromImage(
    prompt: string,
    image: string | string[],
    options: GenerateOptions = {}
  ): Promise<string> {
    const {
      model,
      size = '2K',
      outputFormat = 'png',
      watermark = false,
      responseFormat = 'url'
    } = options;

    const endpointId = model || process.env.ARK_IMAGE_ENDPOINT;

    if (!endpointId) {
      throw new Error(
        '未配置文生图端点ID。请在 .env 文件中设置 ARK_IMAGE_ENDPOINT=ep-xxxxx'
      );
    }

    // 处理图片输入（本地文件转base64）
    const processedImage = this.processImageInput(image);

    const requestBody: any = {
      model: endpointId,
      prompt,
      image: processedImage,
      size,
      output_format: outputFormat,
      watermark,
      response_format: responseFormat
    };

    console.log(`[请求] 端点: ${endpointId}`);
    console.log(`[请求] 提示词: ${prompt}`);
    console.log(`[请求] 参考图: ${Array.isArray(image) ? image.length + '张图片' : typeof processedImage === 'string' && processedImage.startsWith('data:') ? 'Base64编码图片' : image}`);
    console.log(`[请求] 尺寸: ${size}`);

    return this.sendRequest(requestBody);
  }

  /**
   * 发送API请求
   */
  private async sendRequest(requestBody: any): Promise<string> {
    const response = await fetch(`${this.baseUrl}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API 请求失败: ${response.status} - ${error}`);
    }

    const data = await response.json() as ImageGenerationResponse;

    // 检查错误
    if (data.error) {
      throw new Error(`API 错误: ${data.error.code} - ${data.error.message}`);
    }

    // 检查图片生成结果
    if (!data.data || data.data.length === 0) {
      throw new Error('API 返回数据为空');
    }

    // 检查是否有错误项
    const errorItem = data.data.find(item => item.error);
    if (errorItem) {
      throw new Error(`图片生成错误: ${errorItem.error?.code} - ${errorItem.error?.message}`);
    }

    // 获取图片URL
    const imageUrl = data.data[0]?.url;
    if (!imageUrl) {
      console.log('[调试] 完整响应:', JSON.stringify(data, null, 2));
      throw new Error('未找到生成的图片URL');
    }

    console.log(`[成功] 生成 ${data.data.length} 张图片`);
    console.log(`[信息] Token 消耗: ${data.usage.total_tokens}`);

    return imageUrl;
  }

  /**
   * 下载图片到本地
   * @param imageUrl 图片URL
   * @param outputPath 保存路径
   */
  async downloadImage(imageUrl: string, outputPath: string): Promise<void> {
    console.log(`[下载] 图片到: ${outputPath}`);

    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`下载图片失败: ${response.status}`);
    }

    const buffer = await response.arrayBuffer();
    fs.writeFileSync(outputPath, Buffer.from(buffer));
    console.log(`[成功] 图片已保存: ${outputPath}`);
  }
}

// ============ 主程序 ============

async function main() {
  const apiKey = process.env.ARK_API_KEY;
  const imageEndpoint = process.env.ARK_IMAGE_ENDPOINT;

  console.log('========================================');
  console.log('       豆包文生图/图生图测试脚本');
  console.log('========================================\n');

  if (!apiKey) {
    console.error('❌ 错误: 未找到 ARK_API_KEY 环境变量');
    console.log('\n请在 .env 文件中添加：');
    console.log('ARK_API_KEY=your-api-key');
    process.exit(1);
  }

  if (!imageEndpoint) {
    console.log('⚠️  未配置文生图端点');
    console.log('\n┌─────────────────────────────────────────────────────┐');
    console.log('│  要使用文生图功能，请按以下步骤操作：                │');
    console.log('├─────────────────────────────────────────────────────┤');
    console.log('│  1. 访问 https://console.volcengine.com/ark/        │');
    console.log('│  2. 进入「在线推理」页面                            │');
    console.log('│  3. 点击「创建端点」                                │');
    console.log('│  4. 选择「图片生成」模型                            │');
    console.log('│  5. 创建后复制端点 ID (ep-xxxxx 格式)               │');
    console.log('│  6. 添加到 .env 文件：                              │');
    console.log('│     ARK_IMAGE_ENDPOINT=ep-xxxxx                     │');
    console.log('└─────────────────────────────────────────────────────┘\n');
    process.exit(1);
  }

  const generator = new ImageGenerator(apiKey);

  // 测试 1: 文生图
  console.log('【测试 1】文生图 - 生成风景图');
  console.log('----------------------------------------');
  try {
    const prompt1 = '一只可爱的橘猫在窗台上晒太阳，阳光透过窗户洒在猫咪身上，温暖的氛围，高清画质';
    const imageUrl1 = await generator.generate(prompt1, { size: '2K' });
    console.log('[成功] 图片URL:', imageUrl1);

    const outputPath1 = path.join(__dirname, 'generated-image-1.png');
    await generator.downloadImage(imageUrl1, outputPath1);
  } catch (error: any) {
    console.error('[错误]:', error.message);
  }

  // 测试 2: 图生图 - 吉卜力风格转换
  console.log('\n【测试 2】图生图 - 转换为吉卜力画风');
  console.log('----------------------------------------');
  try {
    const inputImagePath = path.join(__dirname, '..', 'puppy_kitten_fight_001.jpg');

    console.log(`[信息] 输入图片: ${inputImagePath}`);

    const prompt2 = '将图片转换为吉卜力工作室的动画风格，保持小狗和小猫的互动场景，柔和的色调，细腻的手绘质感，梦幻般的背景，宫崎骏风格';
    const imageUrl2 = await generator.generateFromImage(prompt2, inputImagePath, {
      size: '2K',
      outputFormat: 'png',
      watermark: false
    });

    console.log('[成功] 生成的图片URL:', imageUrl2);

    const outputPath2 = path.join(__dirname, 'ghibli-style-puppy-kitten.png');
    await generator.downloadImage(imageUrl2, outputPath2);
  } catch (error: any) {
    console.error('[错误]:', error.message);
  }

  // 测试 3: 图生图 - 风格转换（如果前面失败）
  console.log('\n【测试 3】图生图 - 油画风格');
  console.log('----------------------------------------');
  try {
    const inputImagePath = path.join(__dirname, '..', 'puppy_kitten_fight_001.jpg');

    const prompt3 = '将图片转换为梵高油画风格，保持两只动物的姿态，星空般的笔触效果，丰富的色彩层次';
    const imageUrl3 = await generator.generateFromImage(prompt3, inputImagePath, {
      size: '2K',
      outputFormat: 'png',
      watermark: false
    });

    console.log('[成功] 生成的图片URL:', imageUrl3);

    const outputPath3 = path.join(__dirname, 'van-gogh-style-puppy-kitten.png');
    await generator.downloadImage(imageUrl3, outputPath3);
  } catch (error: any) {
    console.error('[错误]:', error.message);
  }

  console.log('\n========================================');
  console.log('              测试完成');
  console.log('========================================');
}

// 运行主程序
main().catch(error => {
  console.error('程序执行失败:', error);
  process.exit(1);
});

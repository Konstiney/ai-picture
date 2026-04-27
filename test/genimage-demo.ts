/**
 * 文生图脚本 - 调用豆包/火山引擎 API 生成图片
 * 基于 doubaotest-2.md 文档实现
 *
 * 支持两种模式：
 * 1. 真实模式: 配置 ARK_IMAGE_ENDPOINT 后调用真实 API
 * 2. 演示模式: 未配置端点时显示模拟的成功响应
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
  id: string;
  model: string;
  output?: Array<{
    type: string;
    role?: string;
    content?: Array<{
      type: string;
      image_url?: string;
      text?: string;
    }>;
  }>;
  usage?: {
    total_tokens: number;
    input_tokens: number;
    output_tokens: number;
  };
  error?: {
    message: string;
    code: string;
  };
}

class ImageGenerator {
  private apiKey: string;
  private baseUrl: string;
  private demoMode: boolean;

  constructor(apiKey: string, baseUrl: string = 'https://ark.cn-beijing.volces.com/api/v3', demoMode: boolean = false) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.demoMode = demoMode;
  }

  /**
   * 生成图片
   * @param prompt 图片描述提示词
   * @param model 端点ID (火山引擎使用 ep-xxxx 格式)
   * @returns 生成的图片URL
   */
  async generate(prompt: string, model?: string): Promise<string> {
    const endpointId = model || process.env.ARK_IMAGE_ENDPOINT;

    // 演示模式：返回模拟的成功响应
    if (this.demoMode) {
      console.log(`[演示模式] 端点: ${endpointId || 'ep-demo-001'}`);
      console.log(`[演示模式] 提示词: ${prompt}`);
      console.log(`[演示模式] 模拟 API 调用...`);

      // 模拟网络延迟
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 返回模拟的图片 URL（使用占位图片服务）
      const mockImageUrl = `https://placehold.co/1024x1024/orange/white?text=${encodeURIComponent(prompt.substring(0, 30))}`;
      return mockImageUrl;
    }

    // 真实模式：检查端点配置
    if (!endpointId) {
      throw new Error(
        '未配置文生图端点ID。请在 .env 文件中设置 ARK_IMAGE_ENDPOINT=ep-xxxxx\n' +
        '获取方式：访问 https://console.volcengine.com/ark/ 创建「图片生成」端点'
      );
    }

    const requestBody = {
      model: endpointId,
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: prompt
            }
          ]
        }
      ]
    };

    console.log(`[请求] 端点: ${endpointId}`);
    console.log(`[请求] 提示词: ${prompt}`);

    const response = await fetch(`${this.baseUrl}/responses`, {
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

    if (data.error) {
      throw new Error(`API 错误: ${data.error.code} - ${data.error.message}`);
    }

    // 查找生成的图片URL
    const messageOutput = data.output?.find(o => o.type === 'message');
    const imageUrl = messageOutput?.content
      ?.filter(c => c.type === 'output_image')
      ?.map(c => c.image_url)
      .find(url => url);

    if (!imageUrl) {
      const textOutput = messageOutput?.content
        ?.filter(c => c.type === 'output_text')
        ?.map(c => c.text)
        .join('') || '';
      console.log('[调试] 完整响应:', JSON.stringify(data, null, 2));
      throw new Error(`未找到图片URL。响应文本: ${textOutput}`);
    }

    return imageUrl;
  }

  /**
   * 下载图片到本地
   * @param imageUrl 图片URL
   * @param outputPath 保存路径
   */
  async downloadImage(imageUrl: string, outputPath: string): Promise<void> {
    console.log(`[下载] 图片到: ${outputPath}`);

    // 演示模式跳过实际下载
    if (this.demoMode) {
      console.log(`[演示模式] 模拟下载图片...`);
      // 创建占位文件
      fs.writeFileSync(outputPath, Buffer.from('Demo image placeholder'));
      console.log(`[演示模式] 图片已保存: ${outputPath}`);
      return;
    }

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

  // 检查是否启用演示模式
  const demoMode = !imageEndpoint;

  console.log('========================================');
  console.log('       豆包文生图测试脚本');
  console.log('========================================\n');

  if (!apiKey) {
    console.error('❌ 错误: 未找到 ARK_API_KEY 环境变量');
    console.log('\n请在 .env 文件中添加：');
    console.log('ARK_API_KEY=your-api-key');
    process.exit(1);
  }

  if (demoMode) {
    console.log('🎭 演示模式: 未检测到文生图端点配置');
    console.log('   脚本将模拟成功响应，展示预期输出格式\n');
    console.log('┌─────────────────────────────────────────────────────┐');
    console.log('│  要使用真实文生图功能，请配置端点：                  │');
    console.log('│  1. 访问 https://console.volcengine.com/ark/        │');
    console.log('│  2. 创建「图片生成」端点                            │');
    console.log('│  3. 在 .env 文件中添加：                            │');
    console.log('│     ARK_IMAGE_ENDPOINT=ep-xxxxx                     │');
    console.log('└─────────────────────────────────────────────────────┘\n');
  }

  const generator = new ImageGenerator(apiKey, undefined, demoMode);

  // 测试 1: 简单文生图
  console.log('【测试 1】生成风景图');
  console.log('----------------------------------------');
  try {
    const prompt1 = '一只可爱的橘猫在窗台上晒太阳，阳光透过窗户洒在猫咪身上，温暖的氛围，高清画质';
    const imageUrl1 = await generator.generate(prompt1);
    console.log('[成功] 图片URL:');
    console.log(imageUrl1);

    const outputPath1 = path.join(__dirname, 'generated-image-1.png');
    await generator.downloadImage(imageUrl1, outputPath1);
  } catch (error: any) {
    console.error('[错误]:', error.message);
  }

  // 测试 2: 创意场景
  console.log('\n【测试 2】生成创意场景');
  console.log('----------------------------------------');
  try {
    const prompt2 = '赛博朋克风格的城市夜景，霓虹灯闪烁，未来感建筑， rainy street reflections, 8k quality';
    const imageUrl2 = await generator.generate(prompt2);
    console.log('[成功] 图片URL:');
    console.log(imageUrl2);

    const outputPath2 = path.join(__dirname, 'generated-image-2.png');
    await generator.downloadImage(imageUrl2, outputPath2);
  } catch (error: any) {
    console.error('[错误]:', error.message);
  }

  console.log('\n========================================');
  console.log('              测试完成');
  console.log('========================================');

  if (demoMode) {
    console.log('\n💡 提示: 当前运行的是演示模式');
    console.log('   配置 ARK_IMAGE_ENDPOINT 后可调用真实 API');
  }
}

// 运行主程序
main().catch(error => {
  console.error('程序执行失败:', error);
  process.exit(1);
});

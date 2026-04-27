/**
 * 文生文脚本 - 调用豆包/火山引擎 API v3 生成文本
 * 基于 doubaotest-1 文档实现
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
interface ApiResponse {
  id: string;
  model: string;
  output: Array<{
    type: string;
    role?: string;
    content?: Array<{
      type: string;
      text?: string;
    }>;
    summary?: Array<{
      type: string;
      text?: string;
    }>;
  }>;
  usage?: {
    total_tokens: number;
    input_tokens: number;
    output_tokens: number;
  };
}

class TextGenerator {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string = 'https://ark.cn-beijing.volces.com/api/v3') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  /**
   * 生成文本
   * @param prompt 用户输入的提示词
   * @param model 模型名称，默认使用文档中的 doubao-seed-1-8-251228
   * @returns 生成的文本
   */
  async generate(prompt: string, model?: string): Promise<string> {
    const modelName = model || process.env.ARK_MODEL || 'doubao-seed-1-8-251228';

    const requestBody = {
      model: modelName,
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

    console.log(`[请求] 模型: ${modelName}`);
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

    const data = await response.json() as ApiResponse;

    // 查找 message 类型的 output（实际回答）
    const messageOutput = data.output?.find(o => o.type === 'message');
    const outputText = messageOutput?.content
      ?.filter(c => c.type === 'output_text')
      ?.map(c => c.text)
      ?.join('') || '';

    return outputText;
  }

  /**
   * 多轮对话生成
   * @param messages 对话历史
   * @param model 模型名称
   * @returns 生成的文本
   */
  async chat(messages: Array<{role: string, text: string}>, model?: string): Promise<string> {
    const modelName = model || process.env.ARK_MODEL || 'doubao-seed-1-8-251228';

    const input = messages.map(msg => ({
      role: msg.role,
      content: [
        {
          type: 'input_text',
          text: msg.text
        }
      ]
    }));

    const requestBody = {
      model: modelName,
      input
    };

    console.log(`[请求] 模型: ${modelName}`);
    console.log(`[请求] 对话轮数: ${messages.length}`);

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

    const data = await response.json() as ApiResponse;

    // 查找 message 类型的 output（实际回答）
    const messageOutput = data.output?.find(o => o.type === 'message');
    const outputText = messageOutput?.content
      ?.filter(c => c.type === 'output_text')
      ?.map(c => c.text)
      ?.join('') || '';

    return outputText;
  }
}

// ============ 主程序 ============

async function main() {
  const apiKey = process.env.ARK_API_KEY;

  if (!apiKey) {
    console.error('❌ 错误: 未找到 ARK_API_KEY 环境变量');
    console.log('\n请在 .env 文件中添加：');
    console.log('ARK_API_KEY=your-api-key');
    process.exit(1);
  }

  const generator = new TextGenerator(apiKey);

  console.log('========================================');
  console.log('       豆包文生文测试脚本');
  console.log('========================================\n');

  // 测试 1: 简单问答
  console.log('【测试 1】简单问答');
  console.log('----------------------------------------');
  try {
    const result1 = await generator.generate('你好！请简单介绍一下自己。');
    console.log('[响应]:\n', result1);
  } catch (error: any) {
    console.error('[错误]:', error.message);
  }

  // 测试 2: 创作任务
  console.log('\n【测试 2】短文创作');
  console.log('----------------------------------------');
  try {
    const result2 = await generator.generate('请用100字左右介绍一下人工智能的发展历程。');
    console.log('[响应]:\n', result2);
  } catch (error: any) {
    console.error('[错误]:', error.message);
  }

  // 测试 3: 多轮对话
  console.log('\n【测试 3】多轮对话');
  console.log('----------------------------------------');
  try {
    const messages = [
      { role: 'user', text: '我想学习编程，有什么建议？' },
      { role: 'assistant', text: '学习编程最重要的是多练习，建议从 Python 开始。' },
      { role: 'user', text: 'Python 有哪些好的学习资源？' }
    ];
    const result3 = await generator.chat(messages);
    console.log('[响应]:\n', result3);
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

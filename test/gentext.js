/**
 * 文生文脚本 - 调用豆包/火山引擎 API 生成文本 (JavaScript 版本)
 */

const fs = require('fs');
const path = require('path');

// 加载 .env 文件
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([A-Z_]+)=(.*)$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2];
      }
    });
  }
}

// 执行加载
loadEnv();

class TextGenerator {
  constructor(apiKey, baseUrl = 'https://ark.cn-beijing.volces.com/api/v3') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  /**
   * 生成文本
   */
  async generate(prompt, options = {}) {
    const {
      model = process.env.ARK_MODEL || 'doubao-pro-32k-241115',
      temperature = 0.7,
      maxTokens = 2048,
      systemPrompt = '你是一个 helpful 的 AI 助手。'
    } = options;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ];

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens
      })
    });

    if (!response.ok) {
      const error = await response.text();
      if (response.status === 404) {
        throw new Error(`模型未找到 (404)。\n\n可能的原因:\n` +
          `1. 模型/端点 ID 不正确\n` +
          `2. 该 API Key 没有访问此模型的权限\n\n` +
          `解决方法:\n` +
          `• 访问 https://console.volcengine.com/ark/\n` +
          `• 在「在线推理」中创建端点，使用 ep-xxxx 格式的端点 ID\n` +
          `• 在 .env 文件中设置 ARK_MODEL=你的端点ID\n\n` +
          `原始错误: ${error}`
        );
      }
      throw new Error(`API 请求失败: ${response.status} - ${error}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }

  /**
   * 流式生成文本
   */
  async generateStream(prompt, onChunk, options = {}) {
    const {
      model = process.env.ARK_MODEL || 'doubao-pro-32k-241115',
      temperature = 0.7,
      maxTokens = 2048,
      systemPrompt = '你是一个 helpful 的 AI 助手。'
    } = options;

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ];

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true
      })
    });

    if (!response.ok) {
      const error = await response.text();
      if (response.status === 404) {
        throw new Error(`模型未找到 (404)。\n\n可能的原因:\n` +
          `1. 模型/端点 ID 不正确\n` +
          `2. 该 API Key 没有访问此模型的权限\n\n` +
          `解决方法:\n` +
          `• 访问 https://console.volcengine.com/ark/\n` +
          `• 在「在线推理」中创建端点，使用 ep-xxxx 格式的端点 ID\n` +
          `• 在 .env 文件中设置 ARK_MODEL=你的端点ID\n\n` +
          `原始错误: ${error}`
        );
      }
      throw new Error(`API 请求失败: ${response.status} - ${error}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices[0]?.delta?.content;
            if (content) {
              onChunk(content);
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    }
  }
}

// ============ 使用示例 ============

async function main() {
  const apiKey = process.env.ARK_API_KEY;

  if (!apiKey || apiKey === 'your-api-key-here') {
    console.error('❌ 请先在 .env 文件中设置有效的 ARK_API_KEY');
    console.log('\n.env 文件位置: D:\\AI生图软件\\.env');
    console.log('格式: ARK_API_KEY=your-actual-api-key');
    process.exit(1);
  }

  const generator = new TextGenerator(apiKey);

  // 示例 1: 普通生成
  console.log('=== 示例 1: 普通生成 ===');
  const prompt = '请写一篇关于人工智能的短文，100字左右。';
  console.log('提示词:', prompt);
  console.log('生成结果:\n');

  try {
    const result = await generator.generate(prompt);
    console.log(result);
  } catch (error) {
    console.error('生成失败:', error.message);
  }

  // 示例 2: 流式生成
  console.log('\n=== 示例 2: 流式生成 ===');
  const streamPrompt = '请用中文介绍豆包大模型的特点。';
  console.log('提示词:', streamPrompt);
  console.log('生成结果:\n');

  try {
    await generator.generateStream(streamPrompt, (chunk) => {
      process.stdout.write(chunk);
    });
    console.log('\n');
  } catch (error) {
    console.error('流式生成失败:', error.message);
  }

  // 示例 3: 自定义系统提示词
  console.log('\n=== 示例 3: 自定义系统提示词 ===');
  const customPrompt = '写一首关于春天的诗。';
  console.log('提示词:', customPrompt);
  console.log('生成结果:\n');

  try {
    const result = await generator.generate(customPrompt, {
      systemPrompt: '你是一位资深的中国古典文学专家，擅长创作古诗词。',
      temperature: 0.9,
      maxTokens: 512
    });
    console.log(result);
  } catch (error) {
    console.error('生成失败:', error.message);
  }
}

main();

module.exports = { TextGenerator };

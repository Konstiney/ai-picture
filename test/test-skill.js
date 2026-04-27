/**
 * 测试 doubao-api skill 是否正常工作
 */

const fs = require('fs');
const path = require('path');

// 从 skill 目录加载 .env
const skillEnvPath = path.join(process.env.HOME || process.env.USERPROFILE, '.claude', 'skills', 'doubao-api', '.env');
const localEnvPath = path.join(__dirname, '.env');

function loadEnv(envPath) {
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([A-Z_]+)=(.+)$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2];
      }
    });
    console.log(`✅ 已加载环境变量: ${envPath}`);
  }
}

// 加载环境变量
loadEnv(skillEnvPath);
loadEnv(localEnvPath);

class TextGenerator {
  constructor(apiKey, baseUrl = 'https://ark.cn-beijing.volces.com/api/v3') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async generate(prompt, options = {}) {
    const model = options.model || process.env.ARK_MODEL || 'doubao-seed-1-8-251228';

    const requestBody = {
      model,
      input: [{
        role: 'user',
        content: [{ type: 'input_text', text: prompt }]
      }]
    };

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

    const data = await response.json();
    const messageOutput = data.output?.find(o => o.type === 'message');
    return messageOutput?.content
      ?.filter(c => c.type === 'output_text')
      ?.map(c => c.text)
      ?.join('') || '';
  }
}

async function main() {
  console.log('========================================');
  console.log('       测试 doubao-api Skill');
  console.log('========================================\n');

  const apiKey = process.env.ARK_API_KEY;

  if (!apiKey) {
    console.error('❌ 错误: 未找到 ARK_API_KEY');
    console.log('请确保 .env 文件中配置了 API Key');
    process.exit(1);
  }

  console.log('✅ API Key 已配置');
  console.log(`📝 模型: ${process.env.ARK_MODEL || 'doubao-seed-1-8-251228'}\n`);

  const generator = new TextGenerator(apiKey);

  // 测试文本生成
  console.log('【测试】文本生成');
  console.log('----------------------------------------');
  console.log('提示词: "你好！请用一句话介绍豆包大模型"\n');

  try {
    const result = await generator.generate('你好！请用一句话介绍豆包大模型');
    console.log('✅ 生成成功！');
    console.log('📝 结果:', result);
  } catch (error) {
    console.error('❌ 错误:', error.message);
  }

  console.log('\n========================================');
  console.log('       Skill 测试完成');
  console.log('========================================');
}

main().catch(console.error);

# 豆包文生文脚本

使用豆包/火山引擎 API 进行文本生成的 TypeScript 脚本。

## 安装依赖

```bash
npm install
```

## 配置 API Key

设置环境变量：

```bash
# Windows PowerShell
$env:ARK_API_KEY="your-api-key"

# Windows CMD
set ARK_API_KEY=your-api-key

# Linux/Mac
export ARK_API_KEY=your-api-key
```

## 运行脚本

```bash
npm run dev
```

或使用 tsx 直接运行：

```bash
npx tsx test/gentext.ts
```

## 使用方法

### 1. 普通文本生成

```typescript
import { TextGenerator } from './test/gentext';

const generator = new TextGenerator('your-api-key');
const result = await generator.generate('写一篇关于AI的文章');
console.log(result);
```

### 2. 流式生成

```typescript
await generator.generateStream('介绍一下豆包', (chunk) => {
  process.stdout.write(chunk);
});
```

### 3. 自定义选项

```typescript
const result = await generator.generate('写一首诗', {
  model: 'doubao-pro-32k-241115',
  temperature: 0.9,
  maxTokens: 1024,
  systemPrompt: '你是一位诗人'
});
```

## 支持的模型

- `doubao-pro-32k-241115` - 豆包 Pro 32K
- `doubao-lite-32k-241015` - 豆包 Lite 32K
- 其他火山引擎模型

## 获取 API Key

1. 访问 [火山引擎控制台](https://console.volcengine.com/)
2. 进入「大模型推理」服务
3. 创建 API Key

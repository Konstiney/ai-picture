# 豆包图生图 (Image-to-Image) API 示例

> 来源：火山引擎官方文档 - Seedream 5.0 lite API 参考
> 文档地址：https://www.volcengine.com/docs/82379/1541523

---

## 接口说明

图生图 API 使用与文生图相同的端点，通过在请求中添加 `image` 参数传入参考图片。

**请求地址**
```
POST https://ark.cn-beijing.volces.com/api/v3/images/generations
```

**请求头**
```
Content-Type: application/json
Authorization: Bearer {ARK_API_KEY}
```

---

## 请求参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `model` | string | ✅ | 模型 ID 或推理接入点 Endpoint ID |
| `prompt` | string | ✅ | 描述要对图片进行的修改或风格转换 |
| `image` | string/array | ✅ | 参考图片，支持 URL 或 Base64 编码。可传入单图或多图（2-14张） |
| `size` | string | - | 输出图片尺寸，如 "2K"、"4K" 或具体像素值如 "2048x2048" |
| `output_format` | string | - | 输出格式："png" 或 "jpeg"（默认） |
| `watermark` | boolean | - | 是否添加水印，默认 true |
| `response_format` | string | - | 返回格式："url"（默认）或 "b64_json" |

### image 参数格式

**方式1：单张图片 URL**
```json
{
  "image": "https://example.com/image.png"
}
```

**方式2：单张图片 Base64**
```json
{
  "image": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
}
```

**方式3：多张图片 URL 数组**
```json
{
  "image": [
    "https://example.com/image1.png",
    "https://example.com/image2.png"
  ]
}
```

---

## cURL 示例

### 基础图生图

```bash
curl https://ark.cn-beijing.volces.com/api/v3/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -d '{
    "model": "doubao-seedream-5-0-260128",
    "prompt": "保持模特姿势和液态服装的流动形状不变。将服装材质从银色金属改为完全透明的清水（或玻璃）。透过液态水流，可以看到模特的皮肤细节。光影从反射变为折射。",
    "image": "https://ark-project.tos-cn-beijing.volces.com/doc_image/seedream4_5_imageToimage.png",
    "size": "2K",
    "output_format": "png",
    "watermark": false
}'
```

**响应示例：**

```json
{
    "model": "doubao-seedream-5-0-260128",
    "created": 1757323224,
    "data": [
        {
            "url": "https://...",
            "size": "1760x2368"
        }
    ],
    "usage": {
        "generated_images": 1,
        "output_tokens": 16280,
        "total_tokens": 16280
    }
}
```

### 多图融合（多参考图生图）

```bash
curl https://ark.cn-beijing.volces.com/api/v3/images/generations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -d '{
    "model": "doubao-seedream-5-0-260128",
    "prompt": "将两张图片的风格融合，创建一个新的艺术作品",
    "image": [
      "https://example.com/style-reference.jpg",
      "https://example.com/content-image.jpg"
    ],
    "size": "2K",
    "output_format": "png",
    "watermark": false
}'
```

---

## Python 示例

```python
import requests
import json

def generate_image_from_image(api_key, model, prompt, image_url, size="2K"):
    """
    图生图 API 调用示例
    
    Args:
        api_key: 火山引擎 API Key
        model: 模型 ID 或 Endpoint ID
        prompt: 图像修改描述
        image_url: 参考图片 URL 或 Base64 编码
        size: 输出尺寸
    
    Returns:
        生成的图片 URL
    """
    url = "https://ark.cn-beijing.volces.com/api/v3/images/generations"
    
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }
    
    payload = {
        "model": model,
        "prompt": prompt,
        "image": image_url,
        "size": size,
        "output_format": "png",
        "watermark": False
    }
    
    try:
        response = requests.post(url, headers=headers, json=payload)
        response.raise_for_status()
        
        result = response.json()
        
        if "data" in result and len(result["data"]) > 0:
            image_url = result["data"][0].get("url")
            print(f"图片生成成功！")
            print(f"图片 URL: {image_url}")
            print(f"图片尺寸: {result['data'][0].get('size')}")
            print(f"Token 消耗: {result['usage']['total_tokens']}")
            return image_url
        else:
            print("未找到生成的图片")
            return None
            
    except requests.exceptions.RequestException as e:
        print(f"请求失败: {e}")
        if hasattr(e.response, 'text'):
            print(f"错误详情: {e.response.text}")
        return None


# 使用示例
if __name__ == "__main__":
    API_KEY = "your-api-key-here"
    MODEL = "doubao-seedream-5-0-260128"
    
    # 示例1：单图风格转换
    result = generate_image_from_image(
        api_key=API_KEY,
        model=MODEL,
        prompt="将图片转换为油画风格，增加梵高式的笔触效果",
        image_url="https://example.com/input-image.jpg",
        size="2K"
    )
    
    # 示例2：多图融合
    result = generate_image_from_image(
        api_key=API_KEY,
        model=MODEL,
        prompt="融合两张图片的元素",
        image_url=[
            "https://example.com/image1.jpg",
            "https://example.com/image2.jpg"
        ],
        size="2K"
    )
```

---

## Node.js / JavaScript 示例

```javascript
const fetch = require('node-fetch');

class ImageToImageGenerator {
  constructor(apiKey, baseUrl = 'https://ark.cn-beijing.volces.com/api/v3') {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  /**
   * 图生图生成
   * @param {string} model - 模型 ID 或 Endpoint ID
   * @param {string} prompt - 图像修改描述
   * @param {string|string[]} image - 参考图片 URL 或数组
   * @param {object} options - 可选参数
   * @returns {Promise<object>} 生成结果
   */
  async generate(model, prompt, image, options = {}) {
    const {
      size = '2K',
      outputFormat = 'png',
      watermark = false,
      responseFormat = 'url'
    } = options;

    const url = `${this.baseUrl}/images/generations`;
    
    const payload = {
      model,
      prompt,
      image,
      size,
      output_format: outputFormat,
      watermark,
      response_format: responseFormat
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`HTTP ${response.status}: ${error}`);
      }

      const data = await response.json();
      
      // 提取生成的图片 URL
      const imageUrl = data.data?.[0]?.url;
      const imageSize = data.data?.[0]?.size;
      
      console.log('✅ 图片生成成功！');
      console.log(`📐 尺寸: ${imageSize}`);
      console.log(`🔗 URL: ${imageUrl}`);
      console.log(`💰 Token 消耗: ${data.usage?.total_tokens}`);
      
      return {
        url: imageUrl,
        size: imageSize,
        usage: data.usage,
        raw: data
      };
      
    } catch (error) {
      console.error('❌ 生成失败:', error.message);
      throw error;
    }
  }

  /**
   * 下载生成的图片
   * @param {string} imageUrl - 图片 URL
   * @param {string} outputPath - 保存路径
   */
  async downloadImage(imageUrl, outputPath) {
    const fs = require('fs');
    
    try {
      const response = await fetch(imageUrl);
      const buffer = await response.arrayBuffer();
      fs.writeFileSync(outputPath, Buffer.from(buffer));
      console.log(`💾 图片已保存: ${outputPath}`);
    } catch (error) {
      console.error('❌ 下载失败:', error.message);
      throw error;
    }
  }
}

// 使用示例
async function main() {
  const generator = new ImageToImageGenerator(process.env.ARK_API_KEY);

  try {
    // 单图风格转换
    const result = await generator.generate(
      'doubao-seedream-5-0-260128',
      '保持模特姿势和液态服装的流动形状不变。将服装材质从银色金属改为完全透明的清水（或玻璃）。透过液态水流，可以看到模特的皮肤细节。',
      'https://ark-project.tos-cn-beijing.volces.com/doc_image/seedream4_5_imageToimage.png',
      {
        size: '2K',
        outputFormat: 'png',
        watermark: false
      }
    );

    // 下载图片
    if (result.url) {
      await generator.downloadImage(result.url, './generated-image.png');
    }

  } catch (error) {
    console.error('错误:', error);
  }
}

// 运行
if (require.main === module) {
  main();
}

module.exports = { ImageToImageGenerator };
```

---

## Go 示例

```go
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

type ImageToImageRequest struct {
	Model          string      `json:"model"`
	Prompt         string      `json:"prompt"`
	Image          interface{} `json:"image"` // string or []string
	Size           string      `json:"size,omitempty"`
	OutputFormat   string      `json:"output_format,omitempty"`
	Watermark      bool        `json:"watermark,omitempty"`
	ResponseFormat string      `json:"response_format,omitempty"`
}

type ImageToImageResponse struct {
	Model   string `json:"model"`
	Created int64  `json:"created"`
	Data    []struct {
		URL    string `json:"url"`
		Size   string `json:"size"`
		B64JSON string `json:"b64_json,omitempty"`
	} `json:"data"`
	Usage struct {
		GeneratedImages int `json:"generated_images"`
		OutputTokens    int `json:"output_tokens"`
		TotalTokens     int `json:"total_tokens"`
	} `json:"usage"`
}

func generateImageFromImage(apiKey string, req ImageToImageRequest) (*ImageToImageResponse, error) {
	url := "https://ark.cn-beijing.volces.com/api/v3/images/generations"
	
	jsonData, err := json.Marshal(req)
	if err != nil {
		return nil, err
	}

	httpReq, err := http.NewRequest("POST", url, bytes.NewBuffer(jsonData))
	if err != nil {
		return nil, err
	}

	httpReq.Header.Set("Content-Type", "application/json")
	httpReq.Header.Set("Authorization", "Bearer "+apiKey)

	client := &http.Client{}
	resp, err := client.Do(httpReq)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("HTTP %d: %s", resp.StatusCode, string(body))
	}

	var result ImageToImageResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, err
	}

	return &result, nil
}

func main() {
	apiKey := os.Getenv("ARK_API_KEY")
	if apiKey == "" {
		fmt.Println("请设置 ARK_API_KEY 环境变量")
		return
	}

	req := ImageToImageRequest{
		Model:        "doubao-seedream-5-0-260128",
		Prompt:       "保持模特姿势和液态服装的流动形状不变。将服装材质从银色金属改为完全透明的清水。",
		Image:        "https://ark-project.tos-cn-beijing.volces.com/doc_image/seedream4_5_imageToimage.png",
		Size:         "2K",
		OutputFormat: "png",
		Watermark:    false,
	}

	result, err := generateImageFromImage(apiKey, req)
	if err != nil {
		fmt.Printf("生成失败: %v\n", err)
		return
	}

	fmt.Println("✅ 图片生成成功！")
	if len(result.Data) > 0 {
		fmt.Printf("📐 尺寸: %s\n", result.Data[0].Size)
		fmt.Printf("🔗 URL: %s\n", result.Data[0].URL)
	}
	fmt.Printf("💰 Token 消耗: %d\n", result.Usage.TotalTokens)
}
```

---

## Java 示例

```java
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import com.google.gson.Gson;

public class ImageToImageExample {
    
    private static final String API_URL = "https://ark.cn-beijing.volces.com/api/v3/images/generations";
    private final String apiKey;
    private final HttpClient httpClient;
    private final Gson gson;
    
    public ImageToImageExample(String apiKey) {
        this.apiKey = apiKey;
        this.httpClient = HttpClient.newHttpClient();
        this.gson = new Gson();
    }
    
    public static class ImageGenerationRequest {
        String model;
        String prompt;
        Object image; // String or List<String>
        String size;
        String output_format;
        Boolean watermark;
        String response_format;
    }
    
    public static class ImageGenerationResponse {
        String model;
        long created;
        List<ImageData> data;
        Usage usage;
    }
    
    public static class ImageData {
        String url;
        String size;
        String b64_json;
    }
    
    public static class Usage {
        int generated_images;
        int output_tokens;
        int total_tokens;
    }
    
    public ImageGenerationResponse generateImage(String model, String prompt, 
                                                  Object image, String size) throws IOException, InterruptedException {
        ImageGenerationRequest request = new ImageGenerationRequest();
        request.model = model;
        request.prompt = prompt;
        request.image = image;
        request.size = size;
        request.output_format = "png";
        request.watermark = false;
        
        String jsonBody = gson.toJson(request);
        
        HttpRequest httpRequest = HttpRequest.newBuilder()
            .uri(URI.create(API_URL))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer " + apiKey)
            .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
            .build();
        
        HttpResponse<String> response = httpClient.send(httpRequest, 
            HttpResponse.BodyHandlers.ofString());
        
        if (response.statusCode() != 200) {
            throw new RuntimeException("HTTP " + response.statusCode() + ": " + response.body());
        }
        
        return gson.fromJson(response.body(), ImageGenerationResponse.class);
    }
    
    public static void main(String[] args) {
        String apiKey = System.getenv("ARK_API_KEY");
        if (apiKey == null) {
            System.out.println("请设置 ARK_API_KEY 环境变量");
            return;
        }
        
        ImageToImageExample client = new ImageToImageExample(apiKey);
        
        try {
            // 单图示例
            ImageGenerationResponse response = client.generateImage(
                "doubao-seedream-5-0-260128",
                "保持模特姿势和液态服装的流动形状不变。将服装材质从银色金属改为完全透明的清水。",
                "https://ark-project.tos-cn-beijing.volces.com/doc_image/seedream4_5_imageToimage.png",
                "2K"
            );
            
            System.out.println("✅ 图片生成成功！");
            if (!response.data.isEmpty()) {
                System.out.println("📐 尺寸: " + response.data.get(0).size);
                System.out.println("🔗 URL: " + response.data.get(0).url);
            }
            System.out.println("💰 Token 消耗: " + response.usage.total_tokens);
            
        } catch (Exception e) {
            System.err.println("❌ 生成失败: " + e.getMessage());
        }
    }
}
```

---

## PHP 示例

```php
<?php

class ImageToImageGenerator {
    private $apiKey;
    private $baseUrl;
    
    public function __construct($apiKey, $baseUrl = 'https://ark.cn-beijing.volces.com/api/v3') {
        $this->apiKey = $apiKey;
        $this->baseUrl = $baseUrl;
    }
    
    /**
     * 图生图生成
     * 
     * @param string $model 模型 ID
     * @param string $prompt 提示词
     * @param string|array $image 参考图片 URL 或数组
     * @param array $options 可选参数
     * @return array 生成结果
     */
    public function generate($model, $prompt, $image, $options = []) {
        $url = $this->baseUrl . '/images/generations';
        
        $payload = array_merge([
            'model' => $model,
            'prompt' => $prompt,
            'image' => $image,
            'size' => $options['size'] ?? '2K',
            'output_format' => $options['output_format'] ?? 'png',
            'watermark' => $options['watermark'] ?? false,
            'response_format' => $options['response_format'] ?? 'url'
        ], $options);
        
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $this->apiKey
        ]);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        
        if (curl_errno($ch)) {
            throw new Exception('cURL Error: ' . curl_error($ch));
        }
        
        curl_close($ch);
        
        if ($httpCode !== 200) {
            throw new Exception("HTTP $httpCode: $response");
        }
        
        $data = json_decode($response, true);
        
        if (isset($data['data'][0]['url'])) {
            echo "✅ 图片生成成功！\n";
            echo "📐 尺寸: " . $data['data'][0]['size'] . "\n";
            echo "🔗 URL: " . $data['data'][0]['url'] . "\n";
            echo "💰 Token 消耗: " . $data['usage']['total_tokens'] . "\n";
        }
        
        return $data;
    }
    
    /**
     * 下载图片
     */
    public function downloadImage($imageUrl, $outputPath) {
        $imageData = file_get_contents($imageUrl);
        if ($imageData === false) {
            throw new Exception("下载图片失败");
        }
        file_put_contents($outputPath, $imageData);
        echo "💾 图片已保存: $outputPath\n";
    }
}

// 使用示例
$apiKey = getenv('ARK_API_KEY') ?: 'your-api-key';
$generator = new ImageToImageGenerator($apiKey);

try {
    // 单图生成
    $result = $generator->generate(
        'doubao-seedream-5-0-260128',
        '保持模特姿势和液态服装的流动形状不变。将服装材质从银色金属改为完全透明的清水。',
        'https://ark-project.tos-cn-beijing.volces.com/doc_image/seedream4_5_imageToimage.png',
        [
            'size' => '2K',
            'output_format' => 'png',
            'watermark' => false
        ]
    );
    
    // 下载图片
    if (isset($result['data'][0]['url'])) {
        $generator->downloadImage($result['data'][0]['url'], './generated-image.png');
    }
    
} catch (Exception $e) {
    echo "❌ 错误: " . $e->getMessage() . "\n";
}
?
```

---

## TypeScript 类型定义

```typescript
// 请求参数类型
interface ImageToImageRequest {
  /** 模型 ID 或 Endpoint ID */
  model: string;
  /** 图像修改描述 */
  prompt: string;
  /** 参考图片，支持单图 URL、多图 URL 数组或 Base64 */
  image: string | string[];
  /** 输出尺寸：如 "2K"、"4K" 或 "2048x2048" */
  size?: string;
  /** 输出格式："png" 或 "jpeg" */
  output_format?: 'png' | 'jpeg';
  /** 是否添加水印 */
  watermark?: boolean;
  /** 返回格式："url" 或 "b64_json" */
  response_format?: 'url' | 'b64_json';
  /** 组图开关 */
  sequential_image_generation?: 'auto' | 'disabled';
  /** 流式输出 */
  stream?: boolean;
}

// 响应数据类型
interface ImageToImageResponse {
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
    tool_usage?: {
      web_search?: number;
    };
  };
  error?: {
    code: string;
    message: string;
  };
}
```

---

## 使用场景示例

### 1. 风格转换

```javascript
// 将照片转换为油画风格
const result = await generator.generate(
  'doubao-seedream-5-0-260128',
  '将这张图片转换为梵高星空风格的油画，保持人物姿态不变',
  'https://example.com/portrait.jpg',
  { size: '2K' }
);
```

### 2. 材质替换

```javascript
// 更换服装材质
const result = await generator.generate(
  'doubao-seedream-5-0-260128',
  '保持模特姿势和液态服装的流动形状不变。将服装材质从银色金属改为完全透明的清水。',
  'https://example.com/fashion.jpg',
  { size: '2K', outputFormat: 'png' }
);
```

### 3. 多图融合

```javascript
// 融合两张图片的风格和内容
const result = await generator.generate(
  'doubao-seedream-5-0-260128',
  '将第一张图片的内容与第二张图片的风格融合',
  [
    'https://example.com/content.jpg',  // 内容图
    'https://example.com/style.jpg'     // 风格图
  ],
  { size: '2K' }
);
```

---

## 注意事项

1. **图片格式**：支持 jpeg、png、webp、bmp、tiff、gif（5.0/4.5/4.0）
2. **图片大小**：单张不超过 10MB
3. **图片像素**：总像素不超过 6000x6000 = 36,000,000 px
4. **参考图数量**：最多支持 14 张参考图
5. **URL 有效期**：生成的图片 URL 24 小时内有效，请及时下载
6. **Base64 格式**：格式为 `data:image/<格式>;base64,<编码>`，格式名必须小写

---

## 相关链接

- [完整 API 文档](./doubao-image-api.md)
- [火山方舟控制台](https://console.volcengine.com/ark/)
- [官方文档](https://www.volcengine.com/docs/82379/1541523)

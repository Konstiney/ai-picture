<template>
  <div class="generate-page">
    <!-- 粒子背景 -->
    <div class="particles-bg">
      <div
        v-for="n in 20"
        :key="n"
        class="particle"
        :style="{
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 20}s`,
          animationDuration: `${15 + Math.random() * 10}s`
        }"
      />
    </div>

    <div class="glass-card generate-card">
      <!-- 标签页切换 -->
      <div class="tab-group generate-tabs">
        <button
          class="tab-item"
          :class="{ active: activeTab === 'text' }"
          @click="activeTab = 'text'"
        >
          <el-icon><EditPen /></el-icon>
          文字创作
        </button>
        <button
          class="tab-item"
          :class="{ active: activeTab === 'image' }"
          @click="activeTab = 'image'"
        >
          <el-icon><Picture /></el-icon>
          以图生图
        </button>
      </div>

      <div class="generate-content">
        <!-- 输入区 -->
        <div class="input-section">
          <div class="section-header">
            <h2>{{ activeTab === 'text' ? '描述你的创意' : '上传参考图片' }}</h2>
            <p class="section-desc">
              {{ activeTab === 'text' ? '用文字描述你想要的画面，AI 将为你创作' : '上传图片并描述想要的风格变化' }}
            </p>
          </div>

          <!-- 文生图输入 -->
          <template v-if="activeTab === 'text'">
            <div class="form-group">
              <label>提示词</label>
              <textarea
                v-model="prompt"
                class="glass-input glass-textarea"
                placeholder="描述你想要的图片画面，例如：一只可爱的金毛幼犬在向日葵花田里奔跑，阳光明媚，温暖的色调，吉卜力动画风格..."
                rows="5"
              />
            </div>

            <div class="form-group">
              <label>画面尺寸</label>
              <div class="size-options">
                <button
                  v-for="size in sizeOptions"
                  :key="size.value"
                  class="size-btn"
                  :class="{ active: selectedSize === size.value }"
                  @click="selectedSize = size.value"
                >
                  {{ size.label }}
                </button>
              </div>
            </div>
          </template>

          <!-- 图生图输入 -->
          <template v-else>
            <div class="form-group">
              <label>上传图片</label>
              <div
                class="upload-area"
                :class="{ 'has-file': uploadedImage }"
                @click="triggerUpload"
                @drop.prevent="handleDrop"
                @dragover.prevent
              >
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/*"
                  style="display: none"
                  @change="handleFileChange"
                />
                <template v-if="!uploadedImage">
                  <el-icon class="upload-icon"><Upload /></el-icon>
                  <p>点击或拖拽图片到此处</p>
                  <span class="upload-hint">支持 JPG、PNG 格式</span>
                </template>
                <template v-else>
                  <img :src="uploadedImage" alt="Preview" />
                  <button class="remove-btn" @click.stop="removeImage">
                    <el-icon><Close /></el-icon>
                  </button>
                </template>
              </div>
            </div>

            <div class="form-group">
              <label>风格描述</label>
              <textarea
                v-model="prompt"
                class="glass-input glass-textarea"
                placeholder="描述你想要的风格转换，例如：转换为吉卜力动画风格，保持主体内容不变，柔和的色调..."
                rows="3"
              />
            </div>
          </template>

          <!-- 风格预设 -->
          <div class="form-group">
            <label>风格预设</label>
            <div class="preset-grid">
              <button
                v-for="preset in stylePresets"
                :key="preset.id"
                class="preset-btn"
                :class="{ active: selectedPreset === preset.id }"
                @click="applyPreset(preset)"
              >
                <span class="preset-icon">{{ preset.icon }}</span>
                <span class="preset-name">{{ preset.name }}</span>
              </button>
            </div>
          </div>

          <!-- 生成按钮 -->
          <button
            class="btn-generate generate-btn"
            :disabled="!canGenerate || imageStore.generating"
            @click="handleGenerate"
          >
            <template v-if="imageStore.generating">
              <div class="progress-ring">
                <svg width="24" height="24">
                  <circle
                    class="progress-bg"
                    cx="12"
                    cy="12"
                    r="10"
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    stroke-width="2"
                  />
                  <circle
                    class="progress-bar"
                    cx="12"
                    cy="12"
                    r="10"
                    fill="none"
                    stroke="#fff"
                    stroke-width="2"
                    stroke-linecap="round"
                    :stroke-dasharray="circumference"
                    :stroke-dashoffset="progressOffset"
                    transform="rotate(-90 12 12)"
                  />
                </svg>
              </div>
              <span>生成中 {{ Math.round(imageStore.generationProgress) }}%</span>
            </template>
            <template v-else>
              <el-icon><MagicStick /></el-icon>
              <span>开始创作</span>
            </template>
          </button>
        </div>

        <!-- 输出区 -->
        <div class="output-section">
          <div v-if="!imageStore.currentImage && !imageStore.generating" class="output-placeholder">
            <div class="placeholder-icon">🎨</div>
            <h3>准备创作</h3>
            <p>输入提示词，点击生成按钮<br>AI 将为你创作独一无二的图片</p>
          </div>

          <div v-else-if="imageStore.generating && !imageStore.currentImage" class="generating-state">
            <div class="loading-ring">
              <div class="loading-ring-inner">🎨</div>
            </div>
            <p class="generating-text">
              AI 正在创作<span class="dots"></span>
            </p>
            <p class="generating-sub">这可能需要 10-30 秒，请耐心等待</p>
          </div>

          <div v-else-if="imageStore.currentImage" class="result-container animate-appear">
            <img
              :src="imageStore.currentImage.original_url || imageStore.currentImage.thumbnail_url"
              alt="Generated"
              class="generated-image"
            />
            <div class="image-info">
              <p class="prompt-text">{{ imageStore.currentImage.prompt }}</p>
              <div class="image-meta">
                <span>{{ imageStore.currentImage.width }} × {{ imageStore.currentImage.height }}</span>
                <span>{{ formatDate(imageStore.currentImage.created_at) }}</span>
              </div>
            </div>
            <div class="image-actions">
              <a
                :href="imageStore.currentImage.original_url"
                download
                class="btn-glass"
              >
                <el-icon><Download /></el-icon>
                下载原图
              </a>
              <button class="btn-glass" @click="saveToGallery">
                <el-icon><Collection /></el-icon>
                已保存到画廊
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useImageStore } from '@/stores/images'

const imageStore = useImageStore()

// 状态
const activeTab = ref('text')
const prompt = ref('')

// 检查是否有从反推页面传递过来的提示词
const analyzePrompt = localStorage.getItem('analyzePrompt')
if (analyzePrompt) {
  prompt.value = analyzePrompt
  localStorage.removeItem('analyzePrompt')
  ElMessage.success('已加载反推的提示词')
}
const selectedSize = ref('2K')
const uploadedImage = ref(null)
const uploadedFile = ref(null)
const fileInput = ref(null)
const selectedPreset = ref(null)
const basePrompt = ref('')

// 风格预设
const stylePresets = [
  {
    id: 'ghibli',
    name: '吉卜力风格',
    icon: '🎬',
    suffix: '，吉卜力动画风格，柔和的色彩，温暖的光线，细腻的手绘质感'
  },
  {
    id: 'cyberpunk',
    name: '赛博朋克',
    icon: '🌃',
    suffix: '，赛博朋克风格，霓虹灯光，未来科技感，夜晚城市背景，高对比度'
  },
  {
    id: 'oil',
    name: '油画风格',
    icon: '🎨',
    suffix: '，古典油画风格，丰富的笔触纹理，大师级光影，博物馆品质'
  },
  {
    id: 'watercolor',
    name: '水彩画',
    icon: '💧',
    suffix: '，水彩画风格，柔和的晕染效果，轻盈透明，艺术感强'
  },
  {
    id: 'pixel',
    name: '像素艺术',
    icon: '👾',
    suffix: '，像素艺术风格，8-bit 游戏风格，复古感，清晰的像素边界'
  },
  {
    id: 'anime',
    name: '日式动漫',
    icon: '✨',
    suffix: '，日式动漫风格，大眼睛，精致细节，鲜艳的色彩，萌系风格'
  },
  {
    id: 'realistic',
    name: '超写实',
    icon: '📷',
    suffix: '，超写实摄影风格，8K 高清，电影级光影，专业摄影质感'
  },
  {
    id: 'sketch',
    name: '铅笔素描',
    icon: '✏️',
    suffix: '，铅笔素描风格，黑白线条，细腻阴影，手绘草图感'
  }
]

// 尺寸选项
const sizeOptions = [
  { label: '1K (1024×1024)', value: '1K' },
  { label: '2K (1440×1440)', value: '2K' },
  { label: '4K (2048×2048)', value: '4K' }
]

// 计算属性
const canGenerate = computed(() => {
  if (activeTab.value === 'text') {
    return prompt.value.trim().length > 0
  } else {
    return prompt.value.trim().length > 0 && uploadedFile.value
  }
})

const circumference = 2 * Math.PI * 10
const progressOffset = computed(() => {
  return circumference - (imageStore.generationProgress / 100) * circumference
})

// 方法
function triggerUpload() {
  fileInput.value?.click()
}

function handleFileChange(e) {
  const file = e.target.files[0]
  if (file) processFile(file)
}

function handleDrop(e) {
  const file = e.dataTransfer.files[0]
  if (file && file.type.startsWith('image/')) {
    processFile(file)
  }
}

function processFile(file) {
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请上传图片文件')
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.warning('图片大小不能超过 10MB')
    return
  }

  uploadedFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedImage.value = e.target.result
  }
  reader.readAsDataURL(file)
}

function removeImage() {
  uploadedImage.value = null
  uploadedFile.value = null
  if (fileInput.value) fileInput.value.value = ''
}

function applyPreset(preset) {
  if (selectedPreset.value === preset.id) {
    // 取消选择
    selectedPreset.value = null
    prompt.value = basePrompt.value
  } else {
    // 应用预设
    selectedPreset.value = preset.id
    basePrompt.value = prompt.value
    // 如果提示词已包含该预设的后缀，则不重复添加
    if (!prompt.value.includes(preset.suffix)) {
      prompt.value = prompt.value + preset.suffix
    }
  }
}

function removePresetFromPrompt() {
  // 当用户手动修改提示词时，清除预设状态
  const currentPreset = stylePresets.find(p => p.id === selectedPreset.value)
  if (currentPreset && !prompt.value.includes(currentPreset.suffix)) {
    selectedPreset.value = null
  }
}

async function handleGenerate() {
  if (!canGenerate.value) return

  let result
  if (activeTab.value === 'text') {
    result = await imageStore.generateFromText(prompt.value, selectedSize.value)
  } else {
    result = await imageStore.generateFromImage(prompt.value, uploadedFile.value, selectedSize.value)
  }

  if (!result.success) {
    ElMessage.error(result.message)
  } else {
    ElMessage.success('图片生成成功！')
  }
}

function saveToGallery() {
  ElMessage.success('已保存到画廊')
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

// 切换标签页时重置状态
watch(activeTab, () => {
  prompt.value = ''
  basePrompt.value = ''
  selectedPreset.value = null
  removeImage()
  imageStore.currentImage = null
})

// 监听提示词变化，处理预设状态
watch(prompt, (newVal, oldVal) => {
  if (selectedPreset.value) {
    const preset = stylePresets.find(p => p.id === selectedPreset.value)
    if (preset && !newVal.includes(preset.suffix)) {
      selectedPreset.value = null
    }
  }
})
</script>

<style scoped>
.generate-page {
  position: relative;
}

.generate-card {
  padding: 40px;
  min-height: calc(100vh - 180px);
}

.generate-tabs {
  margin-bottom: 32px;
}

.generate-tabs .tab-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.generate-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 50px;
}

.input-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.section-desc {
  color: var(--text-muted);
  font-size: 0.95rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  opacity: 0.9;
}

.size-options {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.size-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.size-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: var(--text-primary);
}

.size-btn.active {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-color: rgba(255, 255, 255, 0.3);
  color: #fff;
}

/* 风格预设 */
.preset-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.preset-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 8px;
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.3s ease;
  color: var(--text-secondary);
}

.preset-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
  color: var(--text-primary);
}

.preset-btn.active {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
  border-color: #667eea;
  color: #fff;
}

.preset-icon {
  font-size: 1.8rem;
}

.preset-name {
  font-size: 0.8rem;
  font-weight: 500;
}

@media (max-width: 768px) {
  .preset-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* 上传区域 */
.upload-area {
  border: 2px dashed var(--glass-border);
  border-radius: var(--radius-md);
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.upload-area:hover {
  border-color: var(--glass-highlight);
  background: rgba(255, 255, 255, 0.05);
}

.upload-area.has-file {
  padding: 0;
  aspect-ratio: 1;
}

.upload-area img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-md);
}

.upload-icon {
  font-size: 3rem;
  color: var(--text-muted);
  margin-bottom: 16px;
}

.upload-area p {
  font-size: 1rem;
  margin-bottom: 8px;
}

.upload-hint {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.remove-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.remove-btn:hover {
  background: rgba(244, 67, 54, 0.8);
}

/* 生成按钮 */
.generate-btn {
  width: 100%;
  margin-top: 10px;
  font-size: 1.1rem;
}

.generate-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.progress-ring {
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-ring circle {
  transition: stroke-dashoffset 0.3s ease;
}

/* 输出区域 */
.output-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-lg);
  border: 2px dashed var(--glass-border);
  min-height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px;
}

.output-placeholder {
  text-align: center;
  opacity: 0.6;
}

.placeholder-icon {
  font-size: 5rem;
  margin-bottom: 20px;
}

.output-placeholder h3 {
  font-size: 1.3rem;
  margin-bottom: 12px;
}

.output-placeholder p {
  font-size: 0.95rem;
  line-height: 1.6;
}

/* 生成中状态 */
.generating-state {
  text-align: center;
}

.generating-text {
  font-size: 1.2rem;
  font-weight: 600;
  margin-top: 24px;
}

.generating-sub {
  font-size: 0.9rem;
  opacity: 0.7;
  margin-top: 8px;
}

.dots::after {
  content: '';
  animation: dots 1.5s steps(4, end) infinite;
}

@keyframes dots {
  0% { content: ''; }
  25% { content: '.'; }
  50% { content: '..'; }
  75% { content: '...'; }
  100% { content: ''; }
}

.loading-ring {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto;
}

.loading-ring::before,
.loading-ring::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 3px solid rgba(255,255,255,0.5);
  animation: pulse 2s ease-out infinite;
}

.loading-ring::after {
  animation-delay: 1s;
}

.loading-ring-inner {
  position: absolute;
  inset: 20px;
  background: linear-gradient(135deg, #667eea, #f093fb);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
}

/* 结果展示 */
.result-container {
  width: 100%;
}

.generated-image {
  width: 100%;
  border-radius: var(--radius-md);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
}

.image-info {
  margin-top: 20px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
}

.prompt-text {
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.image-meta {
  display: flex;
  gap: 16px;
  font-size: 0.85rem;
  opacity: 0.7;
}

.image-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
  justify-content: center;
}

@media (max-width: 968px) {
  .generate-content {
    grid-template-columns: 1fr;
  }

  .generate-card {
    padding: 24px;
  }

  .output-section {
    min-height: 350px;
  }
}

/* 浅色主题适配 */
:root.light .size-btn {
  background: rgba(0, 0, 0, 0.05);
  color: rgba(26, 26, 46, 0.7);
}

:root.light .size-btn:hover {
  background: rgba(0, 0, 0, 0.1);
}

:root.light .size-btn.active {
  color: #fff;
}

:root.light .preset-btn {
  background: rgba(0, 0, 0, 0.05);
  color: rgba(26, 26, 46, 0.7);
}

:root.light .preset-btn:hover {
  background: rgba(0, 0, 0, 0.08);
  color: var(--text-primary);
}

:root.light .preset-btn.active {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2));
  border-color: #667eea;
}

:root.light .output-section {
  background: rgba(0, 0, 0, 0.03);
  border-color: rgba(0, 0, 0, 0.1);
}

:root.light .image-info {
  background: rgba(0, 0, 0, 0.05);
}

:root.light .upload-area:hover {
  background: rgba(0, 0, 0, 0.02);
}
</style>

<template>
  <div class="analyze-page">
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

    <div class="glass-card analyze-card">
      <div class="analyze-content">
        <!-- 输入区 -->
        <div class="input-section">
          <div class="section-header">
            <h2>图片反推提示词</h2>
            <p class="section-desc">上传图片，AI 将分析内容并生成适合的画图提示词</p>
          </div>

          <!-- 上传图片 -->
          <div class="form-group">
            <label>上传图片</label>
            <div
              class="upload-area"
              :class="{ 'has-file': uploadedImage, 'drag-over': isDragOver }"
              @click="triggerUpload"
              @drop.prevent="handleDrop"
              @dragover.prevent="isDragOver = true"
              @dragleave.prevent="isDragOver = false"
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
                <span class="upload-hint">支持 JPG、PNG、WebP 格式，最大 10MB</span>
              </template>
              <template v-else>
                <img :src="uploadedImage" alt="Preview" />
                <div class="upload-overlay" @click.stop="clearImage">
                  <el-icon><Delete /></el-icon>
                  <span>点击移除</span>
                </div>
              </template>
            </div>
          </div>

          <!-- 分析按钮 -->
          <button
            class="generate-btn"
            :disabled="!uploadedFile || isAnalyzing"
            @click="analyzeImage"
          >
            <el-icon v-if="isAnalyzing" class="loading-icon"><Loading /></el-icon>
            <el-icon v-else><MagicStick /></el-icon>
            {{ isAnalyzing ? '分析中...' : '开始分析' }}
          </button>
        </div>

        <!-- 结果区 -->
        <div class="result-section">
          <div class="result-placeholder" v-if="!result && !isAnalyzing">
            <el-icon class="result-icon"><Picture /></el-icon>
            <h3>准备分析</h3>
            <p>上传图片后，AI 将为你生成详细的绘画提示词</p>
          </div>

          <div class="analyzing-state" v-else-if="isAnalyzing">
            <div class="analyzing-animation">
              <div class="scan-line"></div>
              <img v-if="uploadedImage" :src="uploadedImage" alt="Analyzing" />
            </div>
            <p class="analyzing-text">AI 正在分析图片内容...</p>
          </div>

          <div class="result-content" v-else-if="result">
            <div class="result-header">
              <h3>分析结果</h3>
              <button class="copy-btn" @click="copyResult">
                <el-icon><CopyDocument /></el-icon>
                {{ copied ? '已复制' : '复制' }}
              </button>
            </div>
            <div class="result-text">
              <p>{{ result }}</p>
            </div>
            <div class="result-actions">
              <button class="use-prompt-btn" @click="usePrompt">
                <el-icon><EditPen /></el-icon>
                使用此提示词创作
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Upload, Delete, Loading, MagicStick, Picture, CopyDocument, EditPen } from '@element-plus/icons-vue'
import api from '../api'

const router = useRouter()
const fileInput = ref(null)
const uploadedImage = ref(null)
const uploadedFile = ref(null)
const isDragOver = ref(false)
const isAnalyzing = ref(false)
const result = ref('')
const copied = ref(false)

const triggerUpload = () => {
  fileInput.value?.click()
}

const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    processFile(file)
  }
}

const handleDrop = (event) => {
  isDragOver.value = false
  const file = event.dataTransfer.files[0]
  if (file && file.type.startsWith('image/')) {
    processFile(file)
  } else {
    ElMessage.error('请上传图片文件')
  }
}

const processFile = (file) => {
  // 检查文件大小 (10MB)
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 10MB')
    return
  }

  // 检查文件类型
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('不支持的图片格式，请上传 JPG/PNG/WebP 格式')
    return
  }

  uploadedFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    uploadedImage.value = e.target.result
  }
  reader.readAsDataURL(file)
}

const clearImage = () => {
  uploadedImage.value = null
  uploadedFile.value = null
  result.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const analyzeImage = async () => {
  if (!uploadedFile.value) {
    ElMessage.warning('请先上传图片')
    return
  }

  isAnalyzing.value = true
  result.value = ''

  try {
    const formData = new FormData()
    formData.append('image', uploadedFile.value)

    const response = await api.post('/analyze/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    result.value = response.prompt
    ElMessage.success('分析成功')
  } catch (error) {
    console.error('分析失败:', error)
    ElMessage.error(error.response?.data?.detail || '分析失败，请重试')
  } finally {
    isAnalyzing.value = false
  }
}

const copyResult = async () => {
  try {
    await navigator.clipboard.writeText(result.value)
    copied.value = true
    ElMessage.success('已复制到剪贴板')
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    ElMessage.error('复制失败')
  }
}

const usePrompt = () => {
  // 将提示词存储到 localStorage，然后跳转到生成页面
  localStorage.setItem('analyzePrompt', result.value)
  router.push('/generate')
}
</script>

<style scoped>
.analyze-page {
  min-height: calc(100vh - 200px);
  padding: 20px;
  position: relative;
}

.particles-bg {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}

.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  animation: float 20s infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(100vh) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100vh) rotate(720deg);
    opacity: 0;
  }
}

.analyze-card {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px;
}

.analyze-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
}

@media (max-width: 900px) {
  .analyze-content {
    grid-template-columns: 1fr;
  }
}

.input-section,
.result-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-header h2 {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.section-desc {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-group label {
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
}

.upload-area {
  border: 2px dashed rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.05);
  min-height: 250px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.upload-area:hover,
.upload-area.drag-over {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
}

.upload-area.has-file {
  padding: 0;
  border-style: solid;
}

.upload-area img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  max-height: 400px;
}

.upload-icon {
  font-size: 48px;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 16px;
}

.upload-area p {
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8px;
}

.upload-hint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  color: white;
}

.upload-area:hover .upload-overlay {
  opacity: 1;
}

.upload-overlay .el-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.generate-btn {
  width: 100%;
  padding: 16px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.generate-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

.generate-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.result-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 24px;
  min-height: 400px;
}

.result-placeholder {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
}

.result-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.result-placeholder h3 {
  font-size: 20px;
  margin-bottom: 8px;
  color: rgba(255, 255, 255, 0.8);
}

.analyzing-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.analyzing-animation {
  position: relative;
  width: 200px;
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
}

.analyzing-animation img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.scan-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #667eea, transparent);
  animation: scan 2s linear infinite;
  z-index: 1;
}

@keyframes scan {
  0% { transform: translateY(0); }
  100% { transform: translateY(200px); }
}

.analyzing-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
}

.result-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.result-header h3 {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.9);
}

.copy-btn {
  padding: 8px 16px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
}

.copy-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.result-text {
  flex: 1;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  padding: 16px;
  overflow-y: auto;
  max-height: 300px;
}

.result-text p {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
  white-space: pre-wrap;
}

.result-actions {
  margin-top: 16px;
  display: flex;
  gap: 12px;
}

.use-prompt-btn {
  flex: 1;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.use-prompt-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}
</style>

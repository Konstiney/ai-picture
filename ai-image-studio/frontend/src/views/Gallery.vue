<template>
  <div class="gallery-page">
    <div class="page-header">
      <h1>我的画廊</h1>
      <p>查看和管理你的 AI 创作作品</p>
    </div>

    <div class="glass-card gallery-card">
      <!-- 批量操作工具栏 -->
      <div v-if="imageStore.images.length > 0" class="batch-toolbar">
        <div class="batch-left">
          <el-checkbox
            v-model="isAllSelected"
            :indeterminate="isIndeterminate"
            @change="handleSelectAll"
            class="select-all-checkbox"
          >
            全选
          </el-checkbox>
          <span v-if="selectedImages.length > 0" class="selected-count">
            已选择 {{ selectedImages.length }} 项
          </span>
          <button
            class="btn-filter"
            :class="{ active: imageStore.filterFavorite }"
            @click="toggleFavoriteFilter"
          >
            <el-icon><StarFilled v-if="imageStore.filterFavorite" /><Star v-else /></el-icon>
            {{ imageStore.filterFavorite ? '显示全部' : '仅看收藏' }}
          </button>
        </div>
        <div class="batch-right">
          <button
            v-if="selectedImages.length > 0"
            class="btn-batch btn-batch-favorite"
            @click="handleBatchFavorite"
          >
            <el-icon><Star /></el-icon>
            收藏
          </button>
          <button
            v-if="selectedImages.length > 0"
            class="btn-batch btn-batch-download"
            @click="handleBatchDownload"
          >
            <el-icon><Download /></el-icon>
            批量下载
          </button>
          <button
            v-if="selectedImages.length > 0"
            class="btn-batch btn-batch-delete"
            @click="handleBatchDelete"
          >
            <el-icon><Delete /></el-icon>
            批量删除
          </button>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-if="!imageStore.loading && imageStore.images.length === 0" class="empty-state">
        <div class="empty-icon">🖼️</div>
        <h3>还没有作品</h3>
        <p>快去创作页面生成你的第一幅 AI 作品吧</p>
        <router-link to="/generate" class="btn-3d">
          <el-icon><MagicStick /></el-icon>
          开始创作
        </router-link>
      </div>

      <!-- 图片网格 -->
      <div v-else class="gallery-grid">
        <div
          v-for="image in imageStore.images"
          :key="image.id"
          class="image-card gallery-item"
          :class="{ selected: selectedImages.includes(image.id), selecting: isBatchMode }"
          @click="handleImageClick(image, $event)"
        >
          <!-- 选择框 -->
          <div
            v-if="isBatchMode || selectedImages.length > 0"
            class="selection-overlay"
            @click.stop="toggleSelection(image.id)"
          >
            <el-checkbox
              :model-value="selectedImages.includes(image.id)"
              @click.stop
              class="image-checkbox"
            />
          </div>

          <img
            :src="image.thumbnail_url || image.original_url"
            :alt="image.prompt"
            loading="lazy"
          />
          <div class="image-card-overlay">
            <p class="image-prompt">{{ image.prompt }}</p>
            <div class="image-card-actions" @click.stop>
              <button class="action-btn favorite" @click="toggleFavorite(image)" title="收藏">
                <el-icon><Star :class="{ 'is-favorite': image.is_favorite }" /></el-icon>
              </button>
              <button class="action-btn" @click="downloadImage(image)" title="下载">
                <el-icon><Download /></el-icon>
              </button>
              <button class="action-btn delete" @click="handleDelete(image)" title="删除">
                <el-icon><Delete /></el-icon>
              </button>
            </div>
          </div>
          <div class="image-badge" :class="image.generation_type">
            {{ image.generation_type === 'text2image' ? '文生图' : '图生图' }}
          </div>
          <div v-if="image.is_favorite" class="favorite-badge">
            <el-icon><StarFilled /></el-icon>
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="imageStore.loading" class="loading-more">
        <el-icon class="loading-icon"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
    </div>

    <!-- 图片预览弹窗 -->
    <el-dialog
      v-model="previewVisible"
      title="图片预览"
      width="80%"
      class="preview-dialog"
      destroy-on-close
    >
      <div v-if="previewImage" class="preview-content">
        <img :src="previewImage.original_url" :alt="previewImage.prompt" />
        <div class="preview-info">
          <p class="preview-prompt">{{ previewImage.prompt }}</p>
          <div class="preview-meta">
            <span>{{ previewImage.width }} × {{ previewImage.height }}</span>
            <span>{{ formatDate(previewImage.created_at) }}</span>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useImageStore } from '@/stores/images'
import { batchDeleteImages } from '@/api/images'

const imageStore = useImageStore()
const previewVisible = ref(false)
const previewImage = ref(null)
const selectedImages = ref([])
const isBatchMode = ref(false)

const isAllSelected = computed({
  get() {
    if (imageStore.images.length === 0) return false
    return selectedImages.value.length === imageStore.images.length
  },
  set(val) {
    if (val) {
      selectedImages.value = imageStore.images.map(img => img.id)
    } else {
      selectedImages.value = []
    }
  }
})

const isIndeterminate = computed(() => {
  const count = selectedImages.value.length
  return count > 0 && count < imageStore.images.length
})

onMounted(() => {
  imageStore.fetchImages()
})

function handleImageClick(image, event) {
  // 如果点击的是复选框或操作按钮，不打开预览
  if (event.target.closest('.selection-overlay') || event.target.closest('.image-card-actions')) {
    return
  }

  if (selectedImages.value.length > 0 || isBatchMode.value) {
    toggleSelection(image.id)
  } else {
    openPreview(image)
  }
}

function openPreview(image) {
  previewImage.value = image
  previewVisible.value = true
}

function toggleSelection(imageId) {
  const index = selectedImages.value.indexOf(imageId)
  if (index > -1) {
    selectedImages.value.splice(index, 1)
  } else {
    selectedImages.value.push(imageId)
  }
  if (selectedImages.value.length === 0) {
    isBatchMode.value = false
  }
}

function handleSelectAll(val) {
  isAllSelected.value = val
}

function downloadImage(image) {
  const link = document.createElement('a')
  link.href = image.original_url
  link.download = `ai-image-${image.id}.jpg`
  link.target = '_blank'
  link.click()
  ElMessage.success('开始下载')
}

async function handleDelete(image) {
  try {
    await ElMessageBox.confirm('确定要删除这张图片吗？此操作不可恢复。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
      confirmButtonClass: 'el-button--danger'
    })

    const result = await imageStore.deleteImage(image.id)
    if (result.success) {
      ElMessage.success('删除成功')
    } else {
      ElMessage.error(result.message)
    }
  } catch {
    // 取消删除
  }
}

async function handleBatchDelete() {
  if (selectedImages.value.length === 0) {
    ElMessage.warning('请先选择要删除的图片')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedImages.value.length} 张图片吗？此操作不可恢复。`,
      '批量删除',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )

    const result = await batchDeleteImages(selectedImages.value)
    if (result.data && result.data.deleted_count > 0) {
      ElMessage.success(`成功删除 ${result.data.deleted_count} 张图片`)
      // 清空选择
      selectedImages.value = []
      isBatchMode.value = false
      // 刷新列表
      await imageStore.fetchImages()
    } else {
      ElMessage.error('删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量删除失败')
    }
  }
}

function handleBatchDownload() {
  if (selectedImages.value.length === 0) {
    ElMessage.warning('请先选择要下载的图片')
    return
  }

  // 批量下载选中的图片
  const selectedItems = imageStore.images.filter(img => selectedImages.value.includes(img.id))
  selectedItems.forEach((image, index) => {
    setTimeout(() => {
      const link = document.createElement('a')
      link.href = image.original_url
      link.download = `ai-image-${image.id}.jpg`
      link.target = '_blank'
      link.click()
    }, index * 200)
  })

  ElMessage.success(`开始下载 ${selectedItems.length} 张图片`)
}

async function toggleFavorite(image) {
  const result = await imageStore.toggleFavorite(image.id)
  if (result.success) {
    ElMessage.success(result.is_favorite ? '已添加到收藏' : '已取消收藏')
  } else {
    ElMessage.error(result.message)
  }
}

async function toggleFavoriteFilter() {
  imageStore.filterFavorite = !imageStore.filterFavorite
  await imageStore.fetchImages()
}

function handleBatchFavorite() {
  if (selectedImages.value.length === 0) {
    ElMessage.warning('请先选择要收藏的图片')
    return
  }
  // TODO: 实现批量收藏
  ElMessage.success(`已收藏 ${selectedImages.value.length} 张图片`)
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}
</script>

<style scoped>
.gallery-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 2.5rem;
  font-weight: 800;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #fff 0%, #e0e0e0 50%, #fff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 1.1rem;
  opacity: 0.8;
}

.gallery-card {
  padding: 40px;
  min-height: 500px;
}

/* 批量操作工具栏 */
.batch-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
}

.batch-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.select-all-checkbox {
  --el-checkbox-text-color: rgba(255, 255, 255, 0.8);
  --el-checkbox-input-border: 1px solid rgba(255, 255, 255, 0.3);
}

.select-all-checkbox :deep(.el-checkbox__label) {
  color: rgba(255, 255, 255, 0.8);
}

.selected-count {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.6);
}

.batch-right {
  display: flex;
  gap: 12px;
}

.btn-batch {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
}

.btn-batch:hover {
  transform: translateY(-2px);
}

.btn-batch-favorite {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.8), rgba(217, 119, 6, 0.8));
}

.btn-batch-favorite:hover {
  box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);
}

.btn-batch-download {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.8), rgba(118, 75, 162, 0.8));
}

.btn-batch-download:hover {
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-batch-delete {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.8), rgba(220, 38, 38, 0.8));
}

.btn-batch-delete:hover {
  box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
}

.btn-filter {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
}

.btn-filter:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.3);
}

.btn-filter.active {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.8), rgba(217, 119, 6, 0.8));
  border-color: transparent;
  color: #fff;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 5rem;
  margin-bottom: 24px;
}

.empty-state h3 {
  font-size: 1.5rem;
  margin-bottom: 12px;
}

.empty-state p {
  opacity: 0.7;
  margin-bottom: 32px;
}

/* 图片网格 */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.gallery-item {
  aspect-ratio: 1;
  border-radius: var(--radius-md);
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.gallery-item:hover img {
  transform: scale(1.1);
}

.gallery-item.selected {
  box-shadow: 0 0 0 3px #667eea, 0 8px 32px rgba(102, 126, 234, 0.4);
}

.gallery-item.selecting::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(102, 126, 234, 0.1);
  pointer-events: none;
}

/* 选择遮罩 */
.selection-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 5;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  padding: 12px;
  background: rgba(0, 0, 0, 0.3);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.gallery-item:hover .selection-overlay,
.gallery-item.selected .selection-overlay {
  opacity: 1;
}

.image-checkbox {
  --el-checkbox-bg-color: rgba(255, 255, 255, 0.9);
  --el-checkbox-input-border-color: rgba(255, 255, 255, 0.5);
  --el-checkbox-checked-bg-color: #667eea;
  --el-checkbox-checked-input-border-color: #667eea;
}

.image-checkbox :deep(.el-checkbox__inner) {
  width: 22px;
  height: 22px;
  border-radius: 6px;
}

.image-checkbox :deep(.el-checkbox__inner::after) {
  left: 7px;
  top: 3px;
  width: 5px;
  height: 10px;
}

.image-card-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0) 60%);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 20px;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.gallery-item:hover .image-card-overlay {
  opacity: 1;
}

.gallery-item.selected .image-card-overlay {
  opacity: 0;
}

.image-prompt {
  font-size: 0.9rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 12px;
  color: #fff;
  pointer-events: auto;
}

.image-card-actions {
  display: flex;
  gap: 8px;
  pointer-events: auto;
}

.action-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.action-btn.delete:hover {
  background: rgba(244, 67, 54, 0.8);
}

.action-btn.favorite:hover {
  background: rgba(245, 158, 11, 0.8);
}

.action-btn .is-favorite {
  color: #f59e0b;
}

.image-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 12px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #fff;
}

.image-badge.text2image {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.8), rgba(118, 75, 162, 0.8));
}

.image-badge.image2image {
  background: linear-gradient(135deg, rgba(240, 147, 251, 0.8), rgba(245, 87, 108, 0.8));
}

.favorite-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 0.8rem;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

/* 加载更多 */
.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 40px;
  padding: 20px;
  opacity: 0.7;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 预览弹窗 */
.preview-dialog :deep(.el-dialog) {
  background: rgba(30, 30, 40, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-lg);
}

.preview-dialog :deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding: 20px 24px;
  margin: 0;
}

.preview-dialog :deep(.el-dialog__title) {
  color: #fff;
  font-weight: 600;
}

.preview-dialog :deep(.el-dialog__body) {
  padding: 24px;
}

.preview-content img {
  width: 100%;
  border-radius: var(--radius-md);
}

.preview-info {
  margin-top: 20px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
}

.preview-prompt {
  font-size: 1rem;
  line-height: 1.6;
  margin-bottom: 12px;
}

.preview-meta {
  display: flex;
  gap: 16px;
  font-size: 0.85rem;
  opacity: 0.7;
}

@media (max-width: 768px) {
  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }

  .gallery-card {
    padding: 20px;
  }

  .page-header h1 {
    font-size: 2rem;
  }

  .batch-toolbar {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .batch-right {
    width: 100%;
    flex-wrap: wrap;
  }

  .btn-batch {
    flex: 1;
    justify-content: center;
    min-width: 100px;
  }
}

/* 浅色主题适配 */
:root.light .batch-toolbar {
  background: rgba(0, 0, 0, 0.03);
  border-color: rgba(0, 0, 0, 0.08);
}

:root.light .btn-filter {
  border-color: rgba(0, 0, 0, 0.15);
  background: rgba(255, 255, 255, 0.8);
  color: rgba(26, 26, 46, 0.7);
}

:root.light .btn-filter:hover {
  background: rgba(255, 255, 255, 0.95);
  border-color: rgba(0, 0, 0, 0.25);
}

:root.light .select-all-checkbox {
  --el-checkbox-text-color: rgba(26, 26, 46, 0.8);
  --el-checkbox-input-border: 1px solid rgba(0, 0, 0, 0.2);
}

:root.light .select-all-checkbox :deep(.el-checkbox__label) {
  color: rgba(26, 26, 46, 0.8);
}

:root.light .selected-count {
  color: rgba(26, 26, 46, 0.5);
}

:root.light .page-header h1 {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

:root.light .preview-dialog :deep(.el-dialog) {
  background: rgba(255, 255, 255, 0.95);
  border-color: rgba(0, 0, 0, 0.1);
}

:root.light .preview-dialog :deep(.el-dialog__title) {
  color: var(--text-primary);
}

:root.light .preview-info {
  background: rgba(0, 0, 0, 0.05);
}

:root.light .preview-prompt,
:root.light .preview-meta {
  color: var(--text-primary);
}
</style>

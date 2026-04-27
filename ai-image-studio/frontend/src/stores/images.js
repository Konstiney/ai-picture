import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  generateTextToImage,
  generateImageToImage,
  getImages,
  deleteImage as deleteImageApi,
  toggleFavorite as toggleFavoriteApi
} from '@/api/images'

export const useImageStore = defineStore('images', () => {
  // State
  const images = ref([])
  const loading = ref(false)
  const generating = ref(false)
  const generationProgress = ref(0)
  const currentImage = ref(null)
  const filterFavorite = ref(false)

  // Actions
  async function generateFromText(prompt, size = '2K') {
    generating.value = true
    generationProgress.value = 0
    currentImage.value = null

    // 模拟进度
    const progressInterval = setInterval(() => {
      if (generationProgress.value < 90) {
        generationProgress.value += Math.random() * 5
      }
    }, 500)

    try {
      const res = await generateTextToImage({ prompt, size })
      generationProgress.value = 100
      currentImage.value = res.image
      return { success: true, image: res.image }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail || '生成失败'
      }
    } finally {
      clearInterval(progressInterval)
      setTimeout(() => {
        generating.value = false
      }, 500)
    }
  }

  async function generateFromImage(prompt, imageFile, size = '2K') {
    generating.value = true
    generationProgress.value = 0
    currentImage.value = null

    const progressInterval = setInterval(() => {
      if (generationProgress.value < 90) {
        generationProgress.value += Math.random() * 5
      }
    }, 500)

    try {
      const res = await generateImageToImage({ prompt, image: imageFile, size })
      generationProgress.value = 100
      currentImage.value = res.image
      return { success: true, image: res.image }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail || '生成失败'
      }
    } finally {
      clearInterval(progressInterval)
      setTimeout(() => {
        generating.value = false
      }, 500)
    }
  }

  async function fetchImages(page = 1, limit = 20) {
    loading.value = true
    try {
      const res = await getImages({
        skip: (page - 1) * limit,
        limit,
        favorite_only: filterFavorite.value
      })
      images.value = res.images
      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail || '获取失败'
      }
    } finally {
      loading.value = false
    }
  }

  async function toggleFavorite(imageId) {
    try {
      const res = await toggleFavoriteApi(imageId)
      // 更新本地状态
      const image = images.value.find(img => img.id === imageId)
      if (image) {
        image.is_favorite = res.data.is_favorite
      }
      return {
        success: true,
        is_favorite: res.data.is_favorite
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail || '操作失败'
      }
    }
  }

  async function deleteImage(imageId) {
    try {
      await deleteImageApi(imageId)
      images.value = images.value.filter(img => img.id !== imageId)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail || '删除失败'
      }
    }
  }

  return {
    images,
    loading,
    generating,
    generationProgress,
    currentImage,
    filterFavorite,
    generateFromText,
    generateFromImage,
    fetchImages,
    deleteImage,
    toggleFavorite
  }
})

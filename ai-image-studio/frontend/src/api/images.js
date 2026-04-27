import api from './index'

export function generateTextToImage(data) {
  const formData = new FormData()
  formData.append('prompt', data.prompt)
  formData.append('size', data.size || '2K')

  return api.post('/generate/text', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function generateImageToImage(data) {
  const formData = new FormData()
  formData.append('prompt', data.prompt)
  formData.append('image', data.image)
  formData.append('size', data.size || '2K')

  return api.post('/generate/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function getImages(params) {
  return api.get('/images', { params })
}

export function deleteImage(imageId) {
  return api.delete(`/images/${imageId}`)
}

export function getImageDetail(imageId) {
  return api.get(`/images/${imageId}`)
}

export function getDownloadUrl(imageId) {
  return api.get(`/images/${imageId}/download`)
}

export function getStatsSummary() {
  return api.get('/images/stats/summary')
}

export function batchDeleteImages(imageIds) {
  return api.post('/images/batch/delete', { image_ids: imageIds })
}

export function toggleFavorite(imageId) {
  return api.post(`/images/${imageId}/favorite`)
}

import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  // 从 localStorage 读取主题设置，默认跟随系统
  const savedTheme = localStorage.getItem('theme')
  const theme = ref(savedTheme || 'auto')

  // 计算实际应用的主题（auto 时根据系统偏好决定）
  const effectiveTheme = ref('dark')

  function updateEffectiveTheme() {
    if (theme.value === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      effectiveTheme.value = prefersDark ? 'dark' : 'light'
    } else {
      effectiveTheme.value = theme.value
    }
  }

  function applyTheme() {
    updateEffectiveTheme()
    const root = document.documentElement

    if (effectiveTheme.value === 'dark') {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
    }
  }

  function setTheme(newTheme) {
    theme.value = newTheme
    localStorage.setItem('theme', newTheme)
    applyTheme()
  }

  // 初始化主题
  updateEffectiveTheme()

  // 监听系统主题变化
  if (typeof window !== 'undefined') {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', () => {
      if (theme.value === 'auto') {
        applyTheme()
      }
    })
  }

  // 监听主题变化并应用
  watch(theme, applyTheme, { immediate: true })

  return {
    theme,
    effectiveTheme,
    setTheme,
    applyTheme
  }
})

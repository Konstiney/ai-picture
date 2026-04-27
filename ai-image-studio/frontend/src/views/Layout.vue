<template>
  <div class="layout">
    <!-- 导航栏 -->
    <nav class="navbar">
      <div class="nav-brand">
        <router-link to="/generate" class="nav-logo-link">
          <span class="nav-logo">🎨 AI Studio</span>
        </router-link>
      </div>

      <div class="nav-links">
        <router-link
          to="/generate"
          class="nav-link"
          :class="{ active: $route.path === '/generate' }"
        >
          <el-icon><MagicStick /></el-icon>
          <span>创作</span>
        </router-link>
        <router-link
          to="/analyze"
          class="nav-link"
          :class="{ active: $route.path === '/analyze' }"
        >
          <el-icon><ZoomIn /></el-icon>
          <span>反推</span>
        </router-link>
        <router-link
          to="/gallery"
          class="nav-link"
          :class="{ active: $route.path === '/gallery' }"
        >
          <el-icon><Picture /></el-icon>
          <span>画廊</span>
        </router-link>
      </div>

      <div class="nav-user">
        <button class="theme-btn" @click="toggleTheme" title="切换主题">
          <el-icon v-if="themeStore.theme === 'dark'"><Moon /></el-icon>
          <el-icon v-else-if="themeStore.theme === 'light'"><Sunny /></el-icon>
          <el-icon v-else><SemiSelect /></el-icon>
        </button>
        <router-link
          to="/profile"
          class="user-info"
          :class="{ active: $route.path === '/profile' }"
        >
          <img
            v-if="authStore.user?.avatar_url"
            :src="authStore.user.avatar_url"
            alt="Avatar"
            class="user-avatar"
          />
          <div v-else class="user-avatar-placeholder">
            {{ authStore.user?.username?.[0]?.toUpperCase() || 'U' }}
          </div>
          <span class="username">{{ authStore.user?.username }}</span>
        </router-link>
        <button class="logout-btn" @click="handleLogout" title="退出登录">
          <el-icon><SwitchButton /></el-icon>
        </button>
      </div>
    </nav>

    <!-- 主内容区 -->
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { useThemeStore } from '@/stores/theme'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

function toggleTheme() {
  const themes = ['light', 'dark', 'auto']
  const currentIndex = themes.indexOf(themeStore.theme)
  const nextIndex = (currentIndex + 1) % themes.length
  const nextTheme = themes[nextIndex]

  themeStore.setTheme(nextTheme)

  const themeNames = {
    light: '浅色主题',
    dark: '深色主题',
    auto: '跟随系统'
  }
  ElMessage.success(`已切换到${themeNames[nextTheme]}`)
}

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    authStore.logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch {
    // 取消
  }
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
  padding-top: 100px;
}

.navbar {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  display: flex;
  align-items: center;
  gap: 40px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50px;
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.37);
}

.nav-logo-link {
  text-decoration: none;
}

.nav-logo {
  font-size: 1.3rem;
  font-weight: 800;
  background: linear-gradient(135deg, #fff, #e0e0e0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  cursor: pointer;
}

.nav-links {
  display: flex;
  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-size: 0.95rem;
  font-weight: 500;
  border-radius: 25px;
  transition: all 0.3s ease;
}

.nav-link:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.active {
  color: #fff;
  background: linear-gradient(135deg, #667eea, #764ba2);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.nav-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-left: 16px;
  border-left: 1px solid rgba(255, 255, 255, 0.2);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 6px 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid transparent;
  border-radius: 30px;
  text-decoration: none;
  color: #fff;
  transition: all 0.3s ease;
  cursor: pointer;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.user-info.active {
  background: linear-gradient(135deg, #667eea, #764ba2);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.user-avatar-placeholder {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #f093fb);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.9rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.username {
  font-size: 0.9rem;
  font-weight: 500;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.logout-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  background: rgba(244, 67, 54, 0.3);
  color: #fff;
}

.theme-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.theme-btn:hover {
  background: rgba(102, 126, 234, 0.3);
  color: #fff;
}

.main-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

@media (max-width: 768px) {
  .navbar {
    left: 10px;
    right: 10px;
    transform: none;
    gap: 15px;
    padding: 10px 15px;
  }

  .nav-links {
    gap: 5px;
  }

  .nav-link {
    padding: 8px 14px;
    font-size: 0.85rem;
  }

  .nav-link span {
    display: none;
  }

  .user-info .username {
    display: none;
  }
}

/* 浅色主题适配 */
:root.light .navbar {
  background: rgba(255, 255, 255, 0.8);
  border-color: rgba(0, 0, 0, 0.1);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.15);
}

:root.light .nav-logo {
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

:root.light .nav-link {
  color: rgba(26, 26, 46, 0.7);
}

:root.light .nav-link:hover {
  color: var(--text-primary);
  background: rgba(0, 0, 0, 0.05);
}

:root.light .nav-link.active {
  color: #fff;
}

:root.light .user-info {
  color: var(--text-primary);
  background: rgba(0, 0, 0, 0.05);
}

:root.light .user-info:hover {
  background: rgba(0, 0, 0, 0.1);
}

:root.light .user-avatar-placeholder {
  color: #fff;
}

:root.light .logout-btn,
:root.light .theme-btn {
  background: rgba(0, 0, 0, 0.05);
  color: rgba(26, 26, 46, 0.7);
}

:root.light .logout-btn:hover {
  background: rgba(244, 67, 54, 0.1);
  color: #ef4444;
}

:root.light .theme-btn:hover {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

:root.light .nav-user {
  border-left-color: rgba(0, 0, 0, 0.1);
}
</style>

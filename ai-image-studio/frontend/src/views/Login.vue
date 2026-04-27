<template>
  <div class="login-page">
    <!-- 粒子背景 -->
    <div class="particles-bg">
      <div
        v-for="n in 30"
        :key="n"
        class="particle"
        :style="{
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 20}s`,
          animationDuration: `${15 + Math.random() * 10}s`
        }"
      />
    </div>

    <div class="login-container">
      <!-- Logo -->
      <div class="logo">
        <div class="logo-icon">🎨</div>
        <h1>AI Image Studio</h1>
        <p>探索无限创意，用 AI 将想象变为现实</p>
      </div>

      <!-- 登录/注册卡片 -->
      <div class="glass-card login-card">
        <!-- 标签切换 -->
        <div class="tab-group login-tabs">
          <button
            class="tab-item"
            :class="{ active: isLogin }"
            @click="isLogin = true"
          >
            登录
          </button>
          <button
            class="tab-item"
            :class="{ active: !isLogin }"
            @click="isLogin = false"
          >
            注册
          </button>
        </div>

        <!-- 登录表单 -->
        <form v-if="isLogin" @submit.prevent="handleLogin" class="form">
          <div class="form-group">
            <label>用户名</label>
            <input
              v-model="loginForm.username"
              type="text"
              class="glass-input"
              placeholder="请输入用户名"
              required
            />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input
              v-model="loginForm.password"
              type="password"
              class="glass-input"
              placeholder="请输入密码"
              required
            />
          </div>
          <button
            type="submit"
            class="btn-generate submit-btn"
            :disabled="authStore.loading"
          >
            <el-icon v-if="authStore.loading" class="loading-icon"><Loading /></el-icon>
            <span v-else>✨</span>
            {{ authStore.loading ? '登录中...' : '立即登录' }}
          </button>
        </form>

        <!-- 注册表单 -->
        <form v-else @submit.prevent="handleRegister" class="form">
          <div class="form-group">
            <label>用户名</label>
            <input
              v-model="registerForm.username"
              type="text"
              class="glass-input"
              placeholder="请输入用户名"
              required
            />
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input
              v-model="registerForm.email"
              type="email"
              class="glass-input"
              placeholder="请输入邮箱"
              required
            />
          </div>
          <div class="form-group">
            <label>密码</label>
            <input
              v-model="registerForm.password"
              type="password"
              class="glass-input"
              placeholder="请输入密码（至少6位）"
              required
              minlength="6"
            />
          </div>
          <button
            type="submit"
            class="btn-generate submit-btn"
            :disabled="authStore.loading"
          >
            <el-icon v-if="authStore.loading" class="loading-icon"><Loading /></el-icon>
            <span v-else>🚀</span>
            {{ authStore.loading ? '注册中...' : '创建账号' }}
          </button>
        </form>
      </div>

      <!-- 提示信息 -->
      <p class="hint">首次使用请先注册账号</p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const isLogin = ref(true)

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  email: '',
  password: ''
})

async function handleLogin() {
  if (!loginForm.username || !loginForm.password) {
    ElMessage.warning('请填写完整信息')
    return
  }

  const result = await authStore.login({
    username: loginForm.username,
    password: loginForm.password
  })

  if (result.success) {
    ElMessage.success('登录成功！')
    router.push('/')
  } else {
    ElMessage.error(result.message)
  }
}

async function handleRegister() {
  if (!registerForm.username || !registerForm.email || !registerForm.password) {
    ElMessage.warning('请填写完整信息')
    return
  }

  if (registerForm.password.length < 6) {
    ElMessage.warning('密码至少需要6位')
    return
  }

  const result = await authStore.register({
    username: registerForm.username,
    email: registerForm.email,
    password: registerForm.password
  })

  if (result.success) {
    ElMessage.success('注册成功！请登录')
    isLogin.value = true
    // 清空表单
    registerForm.username = ''
    registerForm.email = ''
    registerForm.password = ''
  } else {
    ElMessage.error(result.message)
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
}

.login-container {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 420px;
  text-align: center;
}

.logo {
  margin-bottom: 40px;
}

.logo-icon {
  font-size: 4rem;
  margin-bottom: 16px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.logo h1 {
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #fff 0%, #e0e0e0 50%, #fff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 12px;
  letter-spacing: -1px;
}

.logo p {
  font-size: 1rem;
  opacity: 0.8;
}

.login-card {
  padding: 40px !important;
}

.login-tabs {
  margin: 0 auto 32px;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  text-align: left;
}

.form-group label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 8px;
  opacity: 0.9;
}

.submit-btn {
  width: 100%;
  margin-top: 10px;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.hint {
  margin-top: 24px;
  font-size: 0.875rem;
  opacity: 0.6;
}
</style>

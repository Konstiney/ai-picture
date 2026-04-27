<template>
  <div class="profile-page">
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

    <div class="glass-card profile-card">
      <!-- 页面标题 -->
      <div class="profile-header">
        <h1 class="page-title">个人中心</h1>
        <p class="page-subtitle">管理你的个人信息和账号安全</p>
      </div>

      <!-- 标签页切换 -->
      <div class="tab-group profile-tabs">
        <button
          class="tab-item"
          :class="{ active: activeTab === 'profile' }"
          @click="activeTab = 'profile'"
        >
          <el-icon><User /></el-icon>
          个人信息
        </button>
        <button
          class="tab-item"
          :class="{ active: activeTab === 'stats' }"
          @click="activeTab = 'stats'"
        >
          <el-icon><DataLine /></el-icon>
          数据统计
        </button>
        <button
          class="tab-item"
          :class="{ active: activeTab === 'password' }"
          @click="activeTab = 'password'"
        >
          <el-icon><Lock /></el-icon>
          修改密码
        </button>
      </div>

      <!-- 个人信息 Tab -->
      <div v-if="activeTab === 'profile'" class="tab-content animate-appear">
        <!-- 头像区域 -->
        <div class="avatar-section">
          <div class="avatar-wrapper" @click="triggerAvatarUpload">
            <img
              v-if="authStore.user?.avatar_url"
              :src="authStore.user.avatar_url"
              alt="Avatar"
              class="avatar-image"
            />
            <div v-else class="avatar-placeholder">
              {{ authStore.user?.username?.[0]?.toUpperCase() || 'U' }}
            </div>
            <div class="avatar-overlay">
              <el-icon><Camera /></el-icon>
              <span>更换头像</span>
            </div>
          </div>
          <input
            ref="avatarInput"
            type="file"
            accept="image/*"
            style="display: none"
            @change="handleAvatarChange"
          />
          <p class="avatar-hint">点击头像上传新图片</p>
        </div>

        <!-- 表单区域 -->
        <div class="form-section">
          <div class="form-group">
            <label>用户名</label>
            <input
              v-model="profileForm.username"
              class="glass-input"
              type="text"
              placeholder="请输入用户名"
            />
          </div>

          <div class="form-group">
            <label>邮箱</label>
            <input
              v-model="profileForm.email"
              class="glass-input"
              type="email"
              placeholder="请输入邮箱"
            />
          </div>

          <div class="form-group">
            <label>注册时间</label>
            <div class="info-text">{{ formatDate(authStore.user?.created_at) }}</div>
          </div>

          <div class="form-actions">
            <button
              class="btn-generate"
              :disabled="!hasProfileChanges || saving"
              @click="saveProfile"
            >
              <template v-if="saving">
                <el-icon class="loading-icon"><Loading /></el-icon>
                保存中...
              </template>
              <template v-else>
                <el-icon><Check /></el-icon>
                保存修改
              </template>
            </button>
          </div>
        </div>
      </div>

      <!-- 数据统计 Tab -->
      <div v-else-if="activeTab === 'stats'" class="tab-content animate-appear">
        <div class="stats-section">
          <!-- 主要统计卡片 -->
          <div class="stats-grid">
            <div class="stat-card primary">
              <div class="stat-icon">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.total_images || 0 }}</div>
                <div class="stat-label">生成图片总数</div>
              </div>
            </div>

            <div class="stat-card">
              <div class="stat-icon">
                <el-icon><Calendar /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ stats.usage_days || 0 }}</div>
                <div class="stat-label">使用天数</div>
              </div>
            </div>
          </div>

          <!-- 详细统计 -->
          <div class="stats-detail">
            <h3 class="detail-title">
              <el-icon><TrendCharts /></el-icon>
              生成统计
            </h3>

            <div class="detail-grid">
              <div class="detail-item">
                <div class="detail-label">
                  <el-icon><Sunrise /></el-icon>
                  今日生成
                </div>
                <div class="detail-value">{{ stats.today_images || 0 }}</div>
              </div>

              <div class="detail-item">
                <div class="detail-label">
                  <el-icon><Calendar /></el-icon>
                  本周生成
                </div>
                <div class="detail-value">{{ stats.week_images || 0 }}</div>
              </div>

              <div class="detail-item">
                <div class="detail-label">
                  <el-icon><DataAnalysis /></el-icon>
                  本月生成
                </div>
                <div class="detail-value">{{ stats.month_images || 0 }}</div>
              </div>
            </div>
          </div>

          <!-- 生成类型分布 -->
          <div class="stats-detail">
            <h3 class="detail-title">
              <el-icon><PieChart /></el-icon>
              生成类型分布
            </h3>

            <div class="type-distribution">
              <div class="type-item">
                <div class="type-info">
                  <div class="type-icon text">
                    <el-icon><EditPen /></el-icon>
                  </div>
                  <div class="type-label">文生图</div>
                </div>
                <div class="type-bar">
                  <div
                    class="type-progress text"
                    :style="{ width: text2imagePercent + '%' }"
                  />
                </div>
                <div class="type-value">{{ stats.text2image_count || 0 }}</div>
              </div>

              <div class="type-item">
                <div class="type-info">
                  <div class="type-icon image">
                    <el-icon><Picture /></el-icon>
                  </div>
                  <div class="type-label">图生图</div>
                </div>
                <div class="type-bar">
                  <div
                    class="type-progress image"
                    :style="{ width: image2imagePercent + '%' }"
                  />
                </div>
                <div class="type-value">{{ stats.image2image_count || 0 }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 修改密码 Tab -->
      <div v-else class="tab-content animate-appear">
        <div class="password-section">
          <div class="form-group">
            <label>当前密码</label>
            <div class="password-input-wrapper">
              <input
                v-model="passwordForm.old_password"
                :type="showOldPassword ? 'text' : 'password'"
                class="glass-input"
                placeholder="请输入当前密码"
              />
              <button
                class="toggle-password"
                @click="showOldPassword = !showOldPassword"
              >
                <el-icon>
                  <View v-if="showOldPassword" />
                  <Hide v-else />
                </el-icon>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>新密码</label>
            <div class="password-input-wrapper">
              <input
                v-model="passwordForm.new_password"
                :type="showNewPassword ? 'text' : 'password'"
                class="glass-input"
                placeholder="请输入新密码（至少6位）"
              />
              <button
                class="toggle-password"
                @click="showNewPassword = !showNewPassword"
              >
                <el-icon>
                  <View v-if="showNewPassword" />
                  <Hide v-else />
                </el-icon>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label>确认新密码</label>
            <div class="password-input-wrapper">
              <input
                v-model="passwordForm.confirm_password"
                :type="showConfirmPassword ? 'text' : 'password'"
                class="glass-input"
                placeholder="请再次输入新密码"
              />
              <button
                class="toggle-password"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                <el-icon>
                  <View v-if="showConfirmPassword" />
                  <Hide v-else />
                </el-icon>
              </button>
            </div>
          </div>

          <div class="password-tips">
            <h4>密码要求：</h4>
            <ul>
              <li :class="{ met: passwordForm.new_password.length >= 6 }">
                <el-icon><CircleCheck v-if="passwordForm.new_password.length >= 6" /><CircleClose v-else /></el-icon>
                至少 6 个字符
              </li>
              <li :class="{ met: passwordForm.new_password === passwordForm.confirm_password && passwordForm.confirm_password }">
                <el-icon><CircleCheck v-if="passwordForm.new_password === passwordForm.confirm_password && passwordForm.confirm_password" /><CircleClose v-else /></el-icon>
                两次输入的密码一致
              </li>
            </ul>
          </div>

          <div class="form-actions">
            <button
              class="btn-generate"
              :disabled="!canChangePassword || changingPassword"
              @click="changePassword"
            >
              <template v-if="changingPassword">
                <el-icon class="loading-icon"><Loading /></el-icon>
                修改中...
              </template>
              <template v-else>
                <el-icon><Lock /></el-icon>
                修改密码
              </template>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { updateProfile, uploadAvatar, changePassword as changePasswordApi } from '@/api/auth'
import { getStatsSummary } from '@/api/images'

const authStore = useAuthStore()

// 状态
const activeTab = ref('profile')
const saving = ref(false)
const changingPassword = ref(false)
const avatarInput = ref(null)
const statsLoading = ref(false)

// 统计数据
const stats = ref({
  total_images: 0,
  month_images: 0,
  week_images: 0,
  today_images: 0,
  text2image_count: 0,
  image2image_count: 0,
  usage_days: 0
})

// 密码显示状态
const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// 表单数据
const profileForm = ref({
  username: authStore.user?.username || '',
  email: authStore.user?.email || ''
})

const passwordForm = ref({
  old_password: '',
  new_password: '',
  confirm_password: ''
})

// 计算属性
const hasProfileChanges = computed(() => {
  return profileForm.value.username !== authStore.user?.username ||
         profileForm.value.email !== authStore.user?.email
})

const canChangePassword = computed(() => {
  return passwordForm.value.old_password &&
         passwordForm.value.new_password.length >= 6 &&
         passwordForm.value.new_password === passwordForm.value.confirm_password
})

const text2imagePercent = computed(() => {
  const total = (stats.value.text2image_count || 0) + (stats.value.image2image_count || 0)
  if (total === 0) return 0
  return Math.round(((stats.value.text2image_count || 0) / total) * 100)
})

const image2imagePercent = computed(() => {
  const total = (stats.value.text2image_count || 0) + (stats.value.image2image_count || 0)
  if (total === 0) return 0
  return Math.round(((stats.value.image2image_count || 0) / total) * 100)
})

// 加载统计数据
async function loadStats() {
  statsLoading.value = true
  try {
    const res = await getStatsSummary()
    stats.value = res
  } catch (error) {
    console.error('加载统计数据失败:', error)
  } finally {
    statsLoading.value = false
  }
}

// 监听标签页切换，切换到统计页时加载数据
watch(activeTab, (newTab) => {
  if (newTab === 'stats') {
    loadStats()
  }
})

// 监听用户数据变化
watch(() => authStore.user, (newUser) => {
  if (newUser) {
    profileForm.value.username = newUser.username || ''
    profileForm.value.email = newUser.email || ''
  }
}, { immediate: true })

// 页面加载时也获取一次统计数据
onMounted(() => {
  loadStats()
})

// 方法
function triggerAvatarUpload() {
  avatarInput.value?.click()
}

async function handleAvatarChange(e) {
  const file = e.target.files[0]
  if (!file) return

  // 验证文件类型
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('只支持 JPG、PNG、GIF、WebP 格式的图片')
    return
  }

  // 验证文件大小（最大 5MB）
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 5MB')
    return
  }

  try {
    ElMessage.info('正在上传头像...')
    const res = await uploadAvatar(file)
    authStore.user = { ...authStore.user, ...res }
    ElMessage.success('头像上传成功')
  } catch (error) {
    ElMessage.error(error.response?.data?.detail || '头像上传失败')
  }

  // 清空 input
  if (avatarInput.value) {
    avatarInput.value.value = ''
  }
}

async function saveProfile() {
  if (!profileForm.value.username.trim()) {
    ElMessage.warning('用户名不能为空')
    return
  }

  if (!profileForm.value.email.trim()) {
    ElMessage.warning('邮箱不能为空')
    return
  }

  saving.value = true
  try {
    const res = await updateProfile({
      username: profileForm.value.username.trim(),
      email: profileForm.value.email.trim()
    })
    authStore.user = { ...authStore.user, ...res }
    ElMessage.success('个人信息更新成功')
  } catch (error) {
    ElMessage.error(error.response?.data?.detail || '更新失败')
  } finally {
    saving.value = false
  }
}

async function changePassword() {
  if (passwordForm.value.new_password !== passwordForm.value.confirm_password) {
    ElMessage.warning('两次输入的新密码不一致')
    return
  }

  if (passwordForm.value.new_password.length < 6) {
    ElMessage.warning('新密码至少 6 个字符')
    return
  }

  changingPassword.value = true
  try {
    await changePasswordApi({
      old_password: passwordForm.value.old_password,
      new_password: passwordForm.value.new_password
    })
    ElMessage.success('密码修改成功')
    // 清空表单
    passwordForm.value = {
      old_password: '',
      new_password: '',
      confirm_password: ''
    }
    showOldPassword.value = false
    showNewPassword.value = false
    showConfirmPassword.value = false
  } catch (error) {
    ElMessage.error(error.response?.data?.detail || '密码修改失败')
  } finally {
    changingPassword.value = false
  }
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.profile-page {
  position: relative;
}

.profile-card {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px;
}

.profile-header {
  text-align: center;
  margin-bottom: 32px;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #fff, #e0e0e0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.page-subtitle {
  color: var(--text-muted);
  font-size: 1rem;
}

.profile-tabs {
  margin: 0 auto 40px;
  justify-content: center;
}

.profile-tabs .tab-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
}

.tab-content {
  animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 头像区域 */
.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 40px;
}

.avatar-wrapper {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  border: 4px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.avatar-wrapper:hover {
  transform: scale(1.05);
  border-color: rgba(255, 255, 255, 0.4);
  box-shadow: 0 8px 30px rgba(102, 126, 234, 0.4);
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea, #f093fb);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  font-weight: 700;
}

.avatar-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  color: #fff;
}

.avatar-overlay .el-icon {
  font-size: 2rem;
  margin-bottom: 4px;
}

.avatar-overlay span {
  font-size: 0.85rem;
}

.avatar-wrapper:hover .avatar-overlay {
  opacity: 1;
}

.avatar-hint {
  margin-top: 16px;
  font-size: 0.9rem;
  color: var(--text-muted);
}

/* 表单区域 */
.form-section {
  max-width: 400px;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--text-primary);
}

.info-text {
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.08);
  border: 2px solid var(--glass-border);
  border-radius: var(--radius-md);
  color: var(--text-muted);
  font-size: 0.95rem;
}

.form-actions {
  margin-top: 32px;
  text-align: center;
}

/* 密码区域 */
.password-section {
  max-width: 400px;
  margin: 0 auto;
}

.password-input-wrapper {
  position: relative;
}

.password-input-wrapper .glass-input {
  padding-right: 50px;
}

.toggle-password {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.toggle-password:hover {
  color: var(--text-primary);
}

.password-tips {
  margin: 24px 0;
  padding: 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-md);
}

.password-tips h4 {
  font-size: 0.95rem;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.password-tips ul {
  list-style: none;
  padding: 0;
}

.password-tips li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: var(--text-muted);
  margin-bottom: 8px;
  transition: color 0.3s ease;
}

.password-tips li.met {
  color: #67c23a;
}

.password-tips li .el-icon {
  font-size: 1rem;
}

/* 统计区域 */
.stats-section {
  max-width: 600px;
  margin: 0 auto;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  background: rgba(255, 255, 255, 0.12);
  transform: translateY(-4px);
}

.stat-card.primary {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
  border-color: rgba(255, 255, 255, 0.3);
}

.stat-card.primary:hover {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.4), rgba(118, 75, 162, 0.4));
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
}

.stat-card.primary .stat-icon {
  background: rgba(255, 255, 255, 0.2);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #fff, #e0e0e0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1;
}

.stat-label {
  font-size: 0.95rem;
  color: var(--text-muted);
  margin-top: 4px;
}

/* 详细统计 */
.stats-detail {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: 24px;
  margin-bottom: 20px;
}

.detail-title {
  font-size: 1.1rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.detail-title .el-icon {
  font-size: 1.2rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.detail-item {
  text-align: center;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-md);
}

.detail-label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.detail-value {
  font-size: 1.8rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea, #f093fb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* 类型分布 */
.type-distribution {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.type-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-md);
}

.type-info {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 100px;
}

.type-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.type-icon.text {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.type-icon.image {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.type-label {
  font-size: 0.9rem;
  font-weight: 500;
}

.type-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.type-progress {
  height: 100%;
  border-radius: 4px;
  transition: width 0.6s ease;
}

.type-progress.text {
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.type-progress.image {
  background: linear-gradient(90deg, #f093fb, #f5576c);
}

.type-value {
  min-width: 40px;
  text-align: right;
  font-size: 1.1rem;
  font-weight: 600;
}

/* 加载动画 */
.loading-icon {
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 响应式 */
@media (max-width: 768px) {
  .profile-card {
    padding: 24px;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .profile-tabs .tab-item {
    padding: 10px 16px;
    font-size: 0.85rem;
  }

  .avatar-wrapper {
    width: 100px;
    height: 100px;
  }

  .avatar-placeholder {
    font-size: 2.5rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .type-item {
    flex-wrap: wrap;
  }

  .type-bar {
    width: 100%;
    order: 3;
  }
}
</style>

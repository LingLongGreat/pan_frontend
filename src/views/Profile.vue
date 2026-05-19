<template>
  <div class="profile-page">
    <!-- 头像卡片 -->
    <div class="profile-card">
      <div class="profile-header">
        <div class="avatar-section">
          <div class="avatar-wrapper" @click="triggerAvatarUpload">
            <el-avatar v-if="avatarFullUrl" :size="80" :src="avatarFullUrl" class="large-avatar" />
            <el-avatar v-else :size="80" class="large-avatar">
              {{ userStore.user?.nickname?.charAt(0)?.toUpperCase() || userStore.user?.username?.charAt(0)?.toUpperCase() }}
            </el-avatar>
            <div v-if="!uploadingAvatar" class="avatar-overlay">
              <el-icon size="20"><Camera /></el-icon>
              <span>更换</span>
            </div>
            <div v-else class="avatar-overlay" style="opacity: 1">
              <el-icon size="20" class="is-loading"><Loading /></el-icon>
              <span>上传中</span>
            </div>
            <input
              ref="avatarInputRef"
              type="file"
              accept="image/jpeg,image/png,image/gif"
              style="display: none"
              @change="handleAvatarChange"
            />
          </div>
          <div class="user-meta">
            <h2>{{ userStore.user?.nickname || userStore.user?.username }}</h2>
            <p>{{ userStore.user?.email || '未设置邮箱' }}</p>
            <el-tag size="small" :type="userStore.user?.status === 1 ? 'success' : 'danger'">
              {{ userStore.user?.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>

    <div class="info-grid">
      <!-- 基本信息 -->
      <div class="info-card">
        <div class="card-header">
          <h3><el-icon><User /></el-icon> 基本信息</h3>
          <el-button v-if="!editingInfo" text type="primary" size="small" @click="startEditInfo">
            <el-icon><Edit /></el-icon> 编辑
          </el-button>
          <div v-else class="edit-actions">
            <el-button text size="small" @click="cancelEditInfo">取消</el-button>
            <el-button type="primary" size="small" :loading="savingInfo" @click="saveInfo">保存</el-button>
          </div>
        </div>
        <div class="info-list">
          <div class="info-row">
            <span class="info-label">用户名</span>
            <span class="info-value">{{ userStore.user?.username || '-' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">昵称</span>
            <span v-if="!editingInfo" class="info-value">{{ userStore.user?.nickname || '-' }}</span>
            <el-input v-else v-model="infoForm.nickname" size="small" placeholder="请输入昵称" maxlength="50" style="width: 200px" />
          </div>
          <div class="info-row">
            <span class="info-label">邮箱</span>
            <span v-if="!editingInfo" class="info-value">{{ userStore.user?.email || '-' }}</span>
            <el-input v-else v-model="infoForm.email" size="small" placeholder="请输入邮箱" style="width: 200px" />
          </div>
          <div class="info-row">
            <span class="info-label">手机号</span>
            <span v-if="!editingInfo" class="info-value">{{ userStore.user?.phone || '-' }}</span>
            <el-input v-else v-model="infoForm.phone" size="small" placeholder="请输入手机号" style="width: 200px" />
          </div>
          <div class="info-row">
            <span class="info-label">注册时间</span>
            <span class="info-value">{{ formatDate(userStore.user?.createTime) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">最后登录</span>
            <span class="info-value">{{ formatDate(userStore.user?.lastLoginTime) }}</span>
          </div>
        </div>
      </div>

      <!-- 存储空间 -->
      <div class="info-card">
        <div class="card-header">
          <h3><el-icon><Coin /></el-icon> 存储空间</h3>
        </div>
        <div class="storage-section">
          <el-progress
            type="dashboard"
            :percentage="storagePercent"
            :stroke-width="8"
            :color="storageColor"
          >
            <template #default="{ percentage }">
              <div class="progress-text">
                <span class="percentage">{{ percentage }}%</span>
                <span class="label">已使用</span>
              </div>
            </template>
          </el-progress>
          <div class="storage-detail">
            <div class="detail-row">
              <span>已使用</span>
              <span>{{ storeStorageInfo?.storageUsedStr || '0 B' }}</span>
            </div>
            <div class="detail-row">
              <span>总容量</span>
              <span>{{ storeStorageInfo?.storageLimitStr || '10 GB' }}</span>
            </div>
            <div class="detail-row">
              <span>文件数</span>
              <span>{{ storeStorageInfo?.fileCount ?? 0 }}</span>
            </div>
            <div class="detail-row">
              <span>文件夹数</span>
              <span>{{ storeStorageInfo?.folderCount ?? 0 }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 安全设置 -->
      <div class="info-card full-width">
        <div class="card-header">
          <h3><el-icon><Lock /></el-icon> 安全设置</h3>
        </div>
        <div class="security-list">
          <div class="security-item">
            <div class="security-info">
              <span class="security-name">登录密码</span>
              <span class="security-desc">已设置，建议定期修改</span>
            </div>
            <el-button text type="primary" size="small" @click="showPasswordDialog = true">修改</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 修改密码弹窗 -->
    <el-dialog
      v-model="showPasswordDialog"
      title="修改密码"
      width="420px"
      :close-on-click-modal="false"
      @closed="resetPasswordForm"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="80px"
      >
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            placeholder="请输入原密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码（6-20位）"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showPasswordDialog = false">取消</el-button>
        <el-button type="primary" :loading="changingPassword" @click="handleChangePassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { User, Coin, Lock, Edit, Camera, Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { updateUserInfo, uploadAvatar, changePassword } from '@/api/user'

const userStore = useUserStore()

// 头像完整 URL（加时间戳防缓存）
const avatarTimestamp = ref(Date.now())
const avatarFullUrl = computed(() => {
  const base = userStore.avatarUrl
  if (!base) return ''
  const sep = base.includes('?') ? '&' : '?'
  return `${base}${sep}t=${avatarTimestamp.value}`
})

// 存储信息 - 优先使用 store 共享数据
const storeStorageInfo = computed(() => userStore.storageInfo)

const storagePercent = computed(() => {
  if (storeStorageInfo.value) {
    return Math.round(storeStorageInfo.value.storagePercent)
  }
  if (userStore.user?.storagePercent) {
    return Math.round(userStore.user.storagePercent)
  }
  return 0
})

const storageColor = computed(() => {
  const p = storagePercent.value
  if (p < 60) return '#3b82f6'
  if (p < 80) return '#f59e0b'
  return '#ef4444'
})

// 基本信息编辑
const editingInfo = ref(false)
const savingInfo = ref(false)
const infoForm = reactive({
  nickname: '',
  email: '',
  phone: '',
})

const startEditInfo = () => {
  infoForm.nickname = userStore.user?.nickname || ''
  infoForm.email = userStore.user?.email || ''
  infoForm.phone = userStore.user?.phone || ''
  editingInfo.value = true
}

const cancelEditInfo = () => {
  editingInfo.value = false
}

const saveInfo = async () => {
  // 基本校验
  if (infoForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(infoForm.email)) {
    ElMessage.warning('邮箱格式不正确')
    return
  }
  if (infoForm.phone && !/^1[3-9]\d{9}$/.test(infoForm.phone)) {
    ElMessage.warning('手机号格式不正确')
    return
  }

  savingInfo.value = true
  try {
    const res = await updateUserInfo({
      nickname: infoForm.nickname,
      email: infoForm.email,
      phone: infoForm.phone,
    })
    if (res.code === 200) {
      ElMessage.success('信息修改成功')
      await userStore.fetchUserInfo()
      editingInfo.value = false
    } else {
      ElMessage.error(res.message || '修改失败')
    }
  } catch (error: any) {
    const msg = error?.response?.data?.message
    if (msg) {
      ElMessage.error(msg)
    }
  } finally {
    savingInfo.value = false
  }
}

// 头像上传
const avatarInputRef = ref<HTMLInputElement>()
const uploadingAvatar = ref(false)

const triggerAvatarUpload = () => {
  if (uploadingAvatar.value) return
  avatarInputRef.value?.click()
}

const handleAvatarChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  // 前端校验
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('仅支持 JPG、PNG、GIF 格式')
    return
  }
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 2MB')
    return
  }

  uploadingAvatar.value = true
  try {
    const res = await uploadAvatar(file)
    if (res.code === 200) {
      ElMessage.success('头像上传成功')
      // 重新获取用户信息以更新头像
      await userStore.fetchUserInfo()
      // 更新时间戳强制刷新头像图片
      avatarTimestamp.value = Date.now()
    } else {
      ElMessage.error(res.message || '上传失败')
    }
  } catch (error: any) {
    const msg = error?.response?.data?.message
    if (msg) {
      ElMessage.error(msg)
    }
  } finally {
    uploadingAvatar.value = false
    // 清空 input 以便再次选择同一文件
    input.value = ''
  }
}

// 修改密码
const showPasswordDialog = ref(false)
const changingPassword = ref(false)
const passwordFormRef = ref<FormInstance>()
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const validateConfirmPassword = (_rule: any, value: any, callback: any) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules: FormRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度6-20位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
}

const handleChangePassword = async () => {
  if (!passwordFormRef.value) return
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      changingPassword.value = true
      try {
        const res = await changePassword({
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword,
        })
        if (res.code === 200) {
          ElMessage.success('密码修改成功，请重新登录')
          showPasswordDialog.value = false
          setTimeout(() => {
            userStore.logout()
          }, 1500)
        } else {
          ElMessage.error(res.message || '修改失败')
        }
      } catch (error: any) {
        const msg = error?.response?.data?.message
        if (msg) {
          ElMessage.error(msg)
        }
      } finally {
        changingPassword.value = false
      }
    }
  })
}

const resetPasswordForm = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordFormRef.value?.resetFields()
}

// 工具函数
const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// 加载存储信息（通过 store 共享）
onMounted(async () => {
  await userStore.fetchStorageInfo()
})
</script>

<style scoped>
.profile-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.profile-header {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  padding: 32px 36px;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-wrapper {
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
}

.large-avatar {
  background: rgba(255, 255, 255, 0.25);
  color: white;
  font-size: 28px;
  font-weight: 700;
  border: 3px solid rgba(255, 255, 255, 0.3);
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  color: white;
}

.avatar-wrapper:hover .avatar-overlay {
  opacity: 1;
}

.avatar-overlay span {
  font-size: 12px;
  margin-top: 2px;
}

.user-meta h2 {
  color: white;
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 4px;
}

.user-meta p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  margin-bottom: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.info-card.full-width {
  grid-column: span 2;
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header h3 .el-icon {
  color: #3b82f6;
}

.edit-actions {
  display: flex;
  gap: 4px;
}

.info-list {
  padding: 8px 20px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid #f8fafc;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  color: #94a3b8;
  font-size: 14px;
}

.info-value {
  color: #334155;
  font-size: 14px;
  font-weight: 500;
}

.storage-section {
  padding: 24px 20px;
  display: flex;
  align-items: center;
  gap: 32px;
}

.progress-text {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.percentage {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
}

.progress-text .label {
  font-size: 12px;
  color: #94a3b8;
}

.storage-detail {
  flex: 1;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  color: #64748b;
}

.security-list {
  padding: 4px 20px;
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid #f8fafc;
}

.security-item:last-child {
  border-bottom: none;
}

.security-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.security-name {
  font-size: 14px;
  color: #334155;
  font-weight: 500;
}

.security-desc {
  font-size: 12px;
  color: #94a3b8;
}

/* 平板适配 */
@media (max-width: 1024px) {
  .profile-page {
    padding: 16px;
  }
}

/* 手机端适配 */
@media (max-width: 768px) {
  .profile-page {
    padding: 12px;
    gap: 16px;
  }
  
  .profile-header {
    flex-direction: column;
    text-align: center;
    padding: 24px 20px;
  }
  
  .avatar-section {
    margin-bottom: 16px;
  }
  
  .user-avatar {
    width: 80px;
    height: 80px;
    font-size: 32px;
  }
  
  .user-info h2 {
    font-size: 20px;
  }
  
  .user-info p {
    font-size: 13px;
  }
  
  /* 两列布局改为单列 */
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .info-card.full-width {
    grid-column: span 1;
  }
  
  .info-card {
    padding: 16px;
  }
  
  .card-title {
    font-size: 15px;
  }
  
  .info-item {
    padding: 12px 0;
  }
  
  .info-label {
    font-size: 13px;
  }
  
  .info-value {
    font-size: 13px;
  }
  
  .storage-card {
    padding: 16px;
  }
  
  .storage-header h3 {
    font-size: 15px;
  }
  
  .security-card {
    padding: 16px;
  }
  
  .security-item {
    padding: 12px 0;
  }
  
  .security-name {
    font-size: 13px;
  }
  
  .security-desc {
    font-size: 11px;
  }
}

/* 小屏幕手机 */
@media (max-width: 480px) {
  .profile-page {
    padding: 10px;
    gap: 12px;
  }
  
  .profile-header {
    padding: 20px 16px;
  }
  
  .user-avatar {
    width: 70px;
    height: 70px;
    font-size: 28px;
  }
  
  .user-info h2 {
    font-size: 18px;
  }
}

/* 弹窗响应式 - 平板适配 */
@media (max-width: 1024px) {
  :deep(.el-dialog) {
    width: 90% !important;
  }
}

/* 弹窗响应式 - 手机端适配 */
@media (max-width: 768px) {
  :deep(.el-dialog) {
    width: 95% !important;
    margin-top: 5vh !important;
  }
  
  :deep(.el-dialog__header) {
    padding: 16px 20px;
  }
  
  :deep(.el-dialog__title) {
    font-size: 16px;
  }
  
  :deep(.el-dialog__body) {
    padding: 16px 20px;
  }
  
  :deep(.el-dialog__footer) {
    padding: 12px 20px;
    display: flex;
    gap: 8px;
  }
  
  :deep(.el-dialog__footer .el-button) {
    flex: 1;
  }
  
  :deep(.el-form-item__label) {
    font-size: 13px;
  }
  
  :deep(.el-form-item) {
    margin-bottom: 16px;
  }
}

/* 小屏幕手机 - 弹窗底部弹出 */
@media (max-width: 480px) {
  :deep(.el-dialog__wrapper) {
    align-items: flex-end;
  }
  
  :deep(.el-dialog) {
    width: 100% !important;
    margin: 0 !important;
    border-radius: 16px 16px 0 0;
    max-height: 90vh;
  }
}
</style>

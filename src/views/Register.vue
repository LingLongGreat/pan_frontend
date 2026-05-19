<template>
  <div class="register-page">
    <div class="register-left">
      <div class="register-brand">
        <div class="brand-icon">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="48" height="48" rx="12" fill="white" fill-opacity="0.2" />
            <path d="M14 18L24 12L34 18V30L24 36L14 30V18Z" fill="white" />
            <path d="M24 12V36M14 18L34 30M34 18L14 30" stroke="rgba(59,130,246,0.6)" stroke-width="1.5" />
          </svg>
        </div>
        <h1>CloudPan</h1>
        <p>注册账号，开启云端存储之旅</p>
      </div>
    </div>
    <div class="register-right">
      <div class="register-form-wrapper">
        <h2>创建账号</h2>
        <p class="form-subtitle">填写以下信息，即可开始使用</p>
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="0"
          size="large"
        >
          <el-form-item prop="username">
            <el-input
              v-model="form.username"
              placeholder="请输入用户名"
              :prefix-icon="User"
              clearable
            />
          </el-form-item>
          <el-form-item prop="email">
            <el-input
              v-model="form.email"
              placeholder="请输入邮箱"
              :prefix-icon="Message"
              clearable
            />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码（至少6位）"
              :prefix-icon="Lock"
              show-password
            />
          </el-form-item>
          <el-form-item prop="confirmPassword">
            <el-input
              v-model="form.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              :prefix-icon="Lock"
              show-password
            />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              class="register-btn"
              :loading="loading"
              @click="handleRegister"
            >
              注 册
            </el-button>
          </el-form-item>
        </el-form>
        <div class="form-footer">
          <span>已有账号？</span>
          <router-link to="/login">立即登录</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Message, Lock } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

/**
 * 生成并设置设备ID Cookie
 * 用于后端识别设备，实现基于设备的注册限制
 */
const initDeviceId = () => {
  // 检查是否已有设备ID
  const existingDeviceId = getCookie('device_id')
  if (existingDeviceId) {
    console.log('设备ID已存在:', existingDeviceId)
    return
  }
  
  // 生成新的设备ID（使用浏览器指纹 + 随机数）
  const deviceId = generateDeviceId()
  
  // 设置Cookie，有效期1年
  setCookie('device_id', deviceId, 365)
  console.log('新设备ID已生成:', deviceId)
}

/**
 * 生成设备唯一标识
 * 结合浏览器特征和随机数，确保同一设备的一致性
 */
const generateDeviceId = (): string => {
  // 获取浏览器指纹信息
  const navigatorInfo = [
    navigator.userAgent,
    navigator.language,
    screen.colorDepth,
    screen.width + 'x' + screen.height,
    new Date().getTimezoneOffset(),
    navigator.platform,
  ].join('|')
  
  // 简单的哈希函数
  let hash = 0
  for (let i = 0; i < navigatorInfo.length; i++) {
    const char = navigatorInfo.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  
  // 添加随机数增强唯一性
  const randomPart = Math.random().toString(36).substring(2, 10)
  
  // 组合生成最终的设备ID
  return `dev_${Math.abs(hash).toString(16)}_${randomPart}`
}

/**
 * 设置Cookie
 */
const setCookie = (name: string, value: string, days: number) => {
  const expires = new Date()
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`
}

/**
 * 获取Cookie
 */
const getCookie = (name: string): string | null => {
  const nameEQ = name + '='
  const ca = document.cookie.split(';')
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i]
    while (c.charAt(0) === ' ') c = c.substring(1, c.length)
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length)
  }
  return null
}

// 组件挂载时初始化设备ID
onMounted(() => {
  initDeviceId()
})

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const validateConfirmPassword = (_rule: any, value: any, callback: any) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度2-20个字符', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
}

const handleRegister = async () => {
  if (!formRef.value) return
  
  // 防止重复提交
  if (loading.value) {
    ElMessage.warning('正在处理中，请勿重复点击')
    return
  }
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        const { confirmPassword, ...registerData } = form
        const result = await userStore.register(registerData)
        if (result === true) {
          ElMessage.success('注册成功')
          router.push('/dashboard')
        } else if (typeof result === 'string') {
          ElMessage.error(result)
        }
      } catch (error: any) {
        // 捕获限流错误并给出友好提示
        const errorMsg = error?.message || error?.response?.data?.message || '注册失败，请稍后重试'
        ElMessage.error(errorMsg)
      } finally {
        // 延迟重置 loading，防止快速连续点击
        setTimeout(() => {
          loading.value = false
        }, 1000)
      }
    }
  })
}
</script>

<style scoped>
.register-page {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.register-left {
  flex: 1;
  background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 60px;
  color: white;
  position: relative;
  overflow: hidden;
}

.register-left::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 60%);
  animation: pulse 8s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.register-brand {
  text-align: center;
  position: relative;
  z-index: 1;
}

.brand-icon {
  width: 72px;
  height: 72px;
  margin: 0 auto 20px;
}

.brand-icon svg {
  width: 100%;
  height: 100%;
}

.register-brand h1 {
  font-size: 42px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 12px;
}

.register-brand p {
  font-size: 16px;
  opacity: 0.8;
  letter-spacing: 1px;
}

.register-right {
  width: 520px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  padding: 60px;
}

.register-form-wrapper {
  width: 100%;
  max-width: 380px;
}

.register-form-wrapper h2 {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 8px;
}

.form-subtitle {
  color: #94a3b8;
  font-size: 14px;
  margin-bottom: 32px;
}

.register-form-wrapper :deep(.el-input__wrapper) {
  border-radius: 10px;
  padding: 4px 12px;
  box-shadow: 0 0 0 1px #e2e8f0 inset;
}

.register-form-wrapper :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #3b82f6 inset;
}

.register-form-wrapper :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #3b82f6 inset !important;
}

.register-btn {
  width: 100%;
  height: 46px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 4px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
  transition: all 0.3s;
}

.register-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
}

.form-footer {
  text-align: center;
  margin-top: 20px;
  color: #94a3b8;
  font-size: 14px;
}

.form-footer a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
  margin-left: 4px;
}

.form-footer a:hover {
  color: #2563eb;
  text-decoration: underline;
}

/* 平板适配 */
@media (max-width: 1024px) {
  .register-left {
    padding: 40px;
  }
  
  .register-brand h1 {
    font-size: 36px;
  }
  
  .brand-icon {
    width: 60px;
    height: 60px;
  }
}

/* 手机端适配 - 隐藏左侧，只显示表单 */
@media (max-width: 768px) {
  .register-left {
    display: none;
  }
  
  .register-right {
    flex: 1;
    padding: 20px;
  }
  
  .register-form-wrapper {
    max-width: 100%;
    padding: 20px;
  }
  
  .register-form-wrapper h2 {
    font-size: 24px;
    text-align: center;
  }
  
  .form-subtitle {
    text-align: center;
    margin-bottom: 24px;
  }
  
  .register-btn {
    height: 44px;
    font-size: 15px;
  }
}

/* 小屏幕手机 */
@media (max-width: 480px) {
  .register-right {
    padding: 16px;
  }
  
  .register-form-wrapper {
    padding: 16px;
  }
  
  .register-form-wrapper h2 {
    font-size: 22px;
  }
  
  .form-subtitle {
    font-size: 13px;
  }
}
</style>

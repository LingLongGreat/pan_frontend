<template>
  <div class="login-page">
    <div class="login-left">
      <div class="login-brand">
        <div class="brand-icon">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="48" height="48" rx="12" fill="white" fill-opacity="0.2" />
            <path d="M14 18L24 12L34 18V30L24 36L14 30V18Z" fill="white" />
            <path d="M24 12V36M14 18L34 30M34 18L14 30" stroke="rgba(59,130,246,0.6)" stroke-width="1.5" />
          </svg>
        </div>
        <h1>CloudPan</h1>
        <p>安全可靠的云端存储，随时随地访问您的文件</p>
      </div>
      <div class="login-features">
        <div class="feature-item">
          <el-icon size="24"><Upload /></el-icon>
          <div>
            <h3>极速上传</h3>
            <p>大文件秒传，断点续传</p>
          </div>
        </div>
        <div class="feature-item">
          <el-icon size="24"><Share /></el-icon>
          <div>
            <h3>便捷分享</h3>
            <p>一键分享，安全可控</p>
          </div>
        </div>
        <div class="feature-item">
          <el-icon size="24"><Lock /></el-icon>
          <div>
            <h3>安全加密</h3>
            <p>端到端加密，隐私保护</p>
          </div>
        </div>
      </div>
    </div>
    <div class="login-right">
      <div class="login-form-wrapper">
        <h2>账号登录</h2>
        <p class="form-subtitle">欢迎回来，请输入您的账号信息</p>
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
          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              class="login-btn"
              :loading="loading"
              @click="handleLogin"
            >
              登 录
            </el-button>
          </el-form-item>
        </el-form>
        <div class="form-footer">
          <span>还没有账号？</span>
          <router-link to="/register">立即注册</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Upload, Share } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const handleLogin = async () => {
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
        const result = await userStore.login(form)
        if (result === true) {
          ElMessage.success('登录成功')
          router.push('/dashboard')
        } else if (typeof result === 'string') {
          ElMessage.error(result)
        }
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
.login-page {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.login-left {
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

.login-left::before {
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

.login-brand {
  text-align: center;
  margin-bottom: 80px;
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

.login-brand h1 {
  font-size: 42px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 12px;
}

.login-brand p {
  font-size: 16px;
  opacity: 0.8;
  letter-spacing: 1px;
}

.login-features {
  display: flex;
  flex-direction: column;
  gap: 28px;
  position: relative;
  z-index: 1;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  transition: all 0.3s;
}

.feature-item:hover {
  background: rgba(255, 255, 255, 0.18);
  transform: translateX(8px);
}

.feature-item h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 2px;
}

.feature-item p {
  font-size: 13px;
  opacity: 0.75;
}

.login-right {
  width: 480px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  padding: 60px;
}

.login-form-wrapper {
  width: 100%;
  max-width: 360px;
}

.login-form-wrapper h2 {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 8px;
}

.form-subtitle {
  color: #94a3b8;
  font-size: 14px;
  margin-bottom: 36px;
}

.login-form-wrapper :deep(.el-input__wrapper) {
  border-radius: 10px;
  padding: 4px 12px;
  box-shadow: 0 0 0 1px #e2e8f0 inset;
}

.login-form-wrapper :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #3b82f6 inset;
}

.login-form-wrapper :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #3b82f6 inset !important;
}

.login-btn {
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

.login-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
}

.form-footer {
  text-align: center;
  margin-top: 24px;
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
  .login-left {
    padding: 40px;
  }
  
  .login-brand h1 {
    font-size: 36px;
  }
  
  .brand-icon {
    width: 60px;
    height: 60px;
  }
}

/* 手机端适配 - 隐藏左侧，只显示表单 */
@media (max-width: 768px) {
  .login-left {
    display: none;
  }
  
  .login-right {
    flex: 1;
    padding: 20px;
  }
  
  .login-form-wrapper {
    max-width: 100%;
    padding: 20px;
  }
  
  .login-form-wrapper h2 {
    font-size: 24px;
    text-align: center;
  }
  
  .form-subtitle {
    text-align: center;
    margin-bottom: 24px;
  }
  
  .login-btn {
    height: 44px;
    font-size: 15px;
  }
}

/* 小屏幕手机 */
@media (max-width: 480px) {
  .login-right {
    padding: 16px;
  }
  
  .login-form-wrapper {
    padding: 16px;
  }
  
  .login-form-wrapper h2 {
    font-size: 22px;
  }
  
  .form-subtitle {
    font-size: 13px;
  }
}
</style>

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, StorageInfo } from '@/types'
import { getUserInfo, getStorageInfo, login as loginApi, register as registerApi, logout as logoutApi } from '@/api/user'
import { getMyShares } from '@/api/share'
import type { LoginRequest, RegisterRequest } from '@/types'
import router from '@/router'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('accessToken'))
  const storageInfo = ref<StorageInfo | null>(null)
  const isAdmin = computed(() => user.value?.role === 'ADMIN')
  const shareCount = ref<number>(0)
  let resolveReady: () => void
  const ready = new Promise<void>((resolve) => { resolveReady = resolve })

  // 头像 URL（拼接后端地址，加时间戳防缓存）
  const avatarUrl = computed(() => {
    const avatar = user.value?.avatar
    if (!avatar) return ''
    // 如果已经是完整URL直接返回，否则拼接
    if (avatar.startsWith('http')) return avatar
    return avatar
  })

  const login = async (data: LoginRequest): Promise<boolean | string> => {
    try {
      const res = await loginApi(data)
      if (res.code === 200) {
        token.value = res.data.accessToken
        localStorage.setItem('accessToken', res.data.accessToken)
        // refreshToken现在存储在HttpOnly Cookie中，不需要手动存储
        await fetchUserInfo()
        return true
      }
      // 业务错误（账号禁用等），返回错误信息
      return res.message || '登录失败'
    } catch (error: any) {
      // 返回后端返回的错误信息
      return error?.message || '登录失败，请稍后重试'
    }
  }

  const register = async (data: RegisterRequest): Promise<boolean | string> => {
    try {
      const res = await registerApi(data)
      if (res.code === 200) {
        // 注册成功后需要用户手动登录，不自动设置token
        return true
      }
      return res.message || '注册失败'
    } catch (error: any) {
      // 返回后端返回的错误信息
      return error?.message || '注册失败，请稍后重试'
    }
  }

  const fetchUserInfo = async () => {
    if (!token.value) return
    try {
      const res = await getUserInfo()
      if (res.code === 200) {
        user.value = res.data
      }
    } catch (error) {
      console.error('获取用户信息失败', error)
    }
  }

  const fetchStorageInfo = async () => {
    if (!token.value) return
    try {
      const res = await getStorageInfo()
      if (res.code === 200) {
        storageInfo.value = res.data
      }
    } catch (error) {
      console.error('获取存储信息失败', error)
    }
  }

  const fetchShareCount = async () => {
    if (!token.value) return
    try {
      const res = await getMyShares(1, 1) // 只获取一页，每页1条，取total
      if (res.code === 200) {
        shareCount.value = res.data.total
      }
    } catch (error) {
      console.error('获取分享数量失败', error)
    }
  }

  const logout = async () => {
    try {
      await logoutApi()
    } finally {
      token.value = null
      user.value = null
      storageInfo.value = null
      localStorage.removeItem('accessToken')
      // refreshToken存储在HttpOnly Cookie中，后端会自动清除
      router.push('/login')
    }
  }

  // 初始化时自动获取用户信息（页面刷新后）
  if (token.value) {
    Promise.all([fetchUserInfo(), fetchStorageInfo()]).finally(resolveReady)
  } else {
    resolveReady()
  }

  return {
    user,
    token,
    storageInfo,
    shareCount,
    avatarUrl,
    isAdmin,
    ready,
    login,
    register,
    fetchUserInfo,
    fetchStorageInfo,
    fetchShareCount,
    logout,
  }
})

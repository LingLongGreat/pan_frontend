import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const request: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 120000, // 默认超时2分钟
})

// 刷新token的状态管理
let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: any) => void
  reject: (reason?: any) => void
}> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  
  failedQueue = []
}

request.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

request.interceptors.response.use(
  (response) => {
    return response.data
  },
  async (error) => {
    // 构造包含响应数据的错误对象
    const errData = error.response?.data || {}
    const errMessage = errData.message || error.message || '请求失败'
    const customError = new Error(errMessage) as any
    customError.code = errData.code
    customError.data = errData.data

    if (error.response?.status === 401) {
      const originalRequest = error.config
      
      // 排除不需要token的接口：登录接口和刷新接口本身
      const isAuthRequest = originalRequest.url?.includes('/auth/login')
        || originalRequest.url?.includes('/auth/refresh')
        || originalRequest.url?.includes('/auth/register')
      
      if (isAuthRequest) {
        // 登录/注册失败，返回具体错误信息
        return Promise.reject(customError)
      }
      
      // 防止对刷新接口本身进行刷新，避免无限递归
      if (originalRequest.url?.includes('/auth/refresh')) {
        localStorage.removeItem('accessToken')
        ElMessage.error('登录已过期，请重新登录')
        router.push('/login')
        return Promise.reject(customError)
      }
      
      // 如果已经在刷新token，将请求加入队列
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return request(originalRequest)
        }).catch(err => {
          return Promise.reject(err)
        })
      }
      
      // refreshToken现在存储在HttpOnly Cookie中，浏览器会自动携带
      isRefreshing = true
      
      try {
        // 使用当前request实例，确保不经过响应拦截器处理刷新请求的401
        const res = await request.post('/auth/refresh', {}, {
          // 跳过错误处理，手动处理
          validateStatus: () => true
        })
        
        // 检查刷新是否成功
        if (res.code === 200 && res.data) {
          const newAccessToken = res.data.accessToken
          // refreshToken在Cookie中，不需要手动存储
          
          localStorage.setItem('accessToken', newAccessToken)
          
          // 处理队列中的其他请求
          processQueue(null, newAccessToken)
          
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          return request(originalRequest)
        } else {
          // 刷新失败
          throw new Error(res.message || '刷新token失败')
        }
      } catch (refreshError: any) {
        // 处理队列中的其他请求
        processQueue(refreshError, null)
        
        localStorage.removeItem('accessToken')
        ElMessage.error('登录已过期，请重新登录')
        router.push('/login')
        return Promise.reject(new Error('登录已过期，请重新登录'))
      } finally {
        isRefreshing = false
      }
    }
    
    // 只在不是401错误时显示错误消息，避免重复提示
    if (error.response?.status !== 401) {
      ElMessage.error(errMessage)
    }
    
    return Promise.reject(customError)
  }
)

export default request

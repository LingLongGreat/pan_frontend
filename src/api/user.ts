import request from './index'
import type { LoginRequest, RegisterRequest, AuthResponse, RegisterResponse, User, ApiResponse, StorageInfo, ChangePasswordRequest, UpdateUserRequest } from '@/types'

export const login = (data: LoginRequest) => {
  return request.post<any, ApiResponse<AuthResponse>>('/auth/login', data)
}

export const register = (data: RegisterRequest) => {
  return request.post<any, ApiResponse<RegisterResponse>>('/auth/register', data)
}

export const refreshToken = () => {
  // refreshToken现在存储在HttpOnly Cookie中，浏览器会自动携带
  return request.post<any, ApiResponse<AuthResponse>>('/auth/refresh', {})
}

export const getUserInfo = () => {
  return request.get<any, ApiResponse<User>>('/user/info')
}

export const logout = () => {
  return request.post<any, ApiResponse<void>>('/auth/logout')
}

export const updateUserInfo = (data: UpdateUserRequest) => {
  return request.put<any, ApiResponse<User>>('/user/info', data)
}

export const uploadAvatar = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post<any, ApiResponse<string>>('/user/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const changePassword = (data: ChangePasswordRequest) => {
  return request.post<any, ApiResponse<void>>('/user/password', data)
}

export const getStorageInfo = () => {
  return request.get<any, ApiResponse<StorageInfo>>('/user/storage')
}

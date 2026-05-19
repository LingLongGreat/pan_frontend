import request from './index'
import type { ApiResponse } from '@/types'

export interface AdminStats {
  totalUsers: number
  activeUsers: number
  disabledUsers: number
  totalFiles: number
  totalStorageUsed: number
}

export interface AdminUserItem {
  id: number
  username: string
  nickname: string
  email: string
  phone: string
  role: string
  status: number
  storageUsed: number
  storageLimit: number
  createdAt: string
}

export interface AdminUserListResponse {
  total: number
  list: AdminUserItem[]
}

export interface AdminFileItem {
  id: number
  fileName: string
  fileSize: number
  fileExt: string
  fileType: string
  ownerId: number
  ownerUsername: string
  createdAt: string
}

export interface AdminFileListResponse {
  total: number
  list: AdminFileItem[]
}

export interface AdminShareItem {
  id: number
  shareCode: string
  ownerId: number
  ownerUsername: string
  fileCount: number
  expireTime: string
  status: number
  createdAt: string
}

export interface AdminShareListResponse {
  total: number
  list: AdminShareItem[]
}

export const getAdminStats = () =>
  request.get<any, ApiResponse<AdminStats>>('/admin/stats')

export const getAdminUsers = (params: { page: number; size: number; keyword?: string }) =>
  request.get<any, ApiResponse<AdminUserListResponse>>('/admin/users', { params })

export const updateUserStatus = (id: number, status: number) =>
  request.put<any, ApiResponse<void>>(`/admin/users/${id}/status`, { status })

export const updateUserStorage = (id: number, storageLimit: number) =>
  request.put<any, ApiResponse<void>>(`/admin/users/${id}/storage`, { storageLimit })

export const getAdminFiles = (params: { page: number; size: number; keyword?: string; fileType?: string }) =>
  request.get<any, ApiResponse<AdminFileListResponse>>('/admin/files', { params })

export const deleteAdminFile = (id: number) =>
  request.delete<any, ApiResponse<void>>(`/admin/files/${id}`)

export const getAdminShares = (params: { page: number; size: number; keyword?: string }) =>
  request.get<any, ApiResponse<AdminShareListResponse>>('/admin/shares', { params })

export const deleteAdminShare = (id: number) =>
  request.delete<any, ApiResponse<void>>(`/admin/shares/${id}`)

export interface FileTypeStat {
  fileType: string
  label: string
  count: number
  totalSize: number
}

export interface StorageTopUser {
  username: string
  storageUsed: number
}

export interface ShareStats {
  totalShares: number
  activeShares: number
  totalViews: number
  totalDownloads: number
}

export interface MonthlyTrend {
  month: string
  count: number
  totalSize: number
}

export interface LoginActivityStats {
  today: number
  thisWeek: number
  thisMonth: number
  older: number
}

export interface AdminChartData {
  fileTypeStats: FileTypeStat[]
  storageTopUsers: StorageTopUser[]
  shareStats: ShareStats
  userRegTrend: MonthlyTrend[]
  fileUploadTrend: MonthlyTrend[]
  loginActivity: LoginActivityStats
}

export const getAdminChartData = () =>
  request.get<any, ApiResponse<AdminChartData>>('/admin/chart-data')

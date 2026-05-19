import request from './index'
import type { ApiResponse } from '@/types'
import type {
  RecycleBinListResponse,
  RecycleBinItem,
  RecycleBinStats,
  RecoverFileRequest,
  RecoverFileResponse,
  CleanupResult,
} from '@/types/file'

/**
 * 获取回收站列表
 */
export const getRecycleBinList = (page: number = 1, size: number = 20) => {
  return request.get<any, ApiResponse<RecycleBinListResponse>>('/recycle-bin', {
    params: { page, size },
  })
}

/**
 * 获取回收站详情
 */
export const getRecycleBinDetail = (id: number) => {
  return request.get<any, ApiResponse<RecycleBinItem>>(`/recycle-bin/${id}`)
}

/**
 * 恢复文件/文件夹
 * @param id 回收站记录ID
 * @param data 恢复请求，包含目标文件夹ID
 */
export const recoverFile = (id: number, data: RecoverFileRequest) => {
  return request.post<any, ApiResponse<RecoverFileResponse>>(`/recycle-bin/${id}/recover`, data)
}

/**
 * 永久删除
 * @param id 回收站记录ID
 */
export const permanentDelete = (id: number) => {
  return request.delete<any, ApiResponse<void>>(`/recycle-bin/${id}`)
}

/**
 * 清空回收站
 */
export const clearRecycleBin = () => {
  return request.delete<any, ApiResponse<CleanupResult>>('/recycle-bin/clear')
}

/**
 * 清理过期文件（管理员接口）
 */
export const cleanupExpiredFiles = () => {
  return request.delete<any, ApiResponse<CleanupResult>>('/recycle-bin/cleanup')
}

/**
 * 获取回收站统计
 */
export const getRecycleBinStats = () => {
  return request.get<any, ApiResponse<RecycleBinStats>>('/recycle-bin/stats')
}

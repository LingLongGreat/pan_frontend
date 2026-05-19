/**
 * 分享模块类型定义
 */

// 分享类型
export type ShareType = 1 | 2 | 3 // 1-文件, 2-文件夹, 3-混合

// 分享项类型
export type ShareItemType = 1 | 2 // 1-文件, 2-文件夹

// 创建分享请求
export interface CreateShareRequest {
  shareType: ShareType
  fileId?: number | null
  folderId?: number | null
  fileIds?: number[]
  folderIds?: number[]
  password?: string
  expireDays?: number
}

// 更新分享请求
export interface UpdateShareRequest {
  password?: string
  expireDays?: number
}

// 访问分享请求
export interface AccessShareRequest {
  shareCode: string
  password?: string
}

// 创建分享响应
export interface CreateShareResponse {
  id: number
  shareCode: string
  shareUrl: string
  shareType: ShareType
  hasPassword: boolean
  itemCount?: number
  expireTime?: string
  createdAt: string
}

// 分享列表项
export interface ShareListItem {
  id: number
  shareCode: string
  shareType: ShareType
  fileName?: string
  fileSize?: number
  fileSizeStr?: string
  hasPassword: boolean
  itemCount?: number
  expireTime?: string
  viewCount: number
  downloadCount: number
  createdAt: string
}

// 分享列表响应
export interface ShareListResponse {
  list: ShareListItem[]
  total: number
  page: number
  size: number
}

// 分享详情响应
export interface ShareDetailResponse {
  id: number
  shareCode: string
  shareType: ShareType
  fileId?: number | null
  folderId?: number | null
  fileName?: string
  fileSize?: number
  fileSizeStr?: string
  folderName?: string
  hasPassword: boolean
  expireTime?: string
  viewCount: number
  downloadCount: number
  status: number
  createdAt: string
  updatedAt?: string
}

// 更新分享响应
export interface UpdateShareResponse {
  id: number
  shareCode: string
  hasPassword: boolean
  expireTime?: string
  updatedAt: string
}

// 访问分享响应
export interface ShareAccessResponse {
  shareCode: string
  shareType: ShareType
  fileId?: number | null
  folderId?: number | null
  fileName?: string
  fileSize?: number
  fileSizeStr?: string
  fileType?: string
  hasPassword: boolean
  viewCount?: number
  createdAt: string
}

// 分享文件项
export interface ShareFileItem {
  id: number
  fileName: string
  fileSize: number
  fileSizeStr: string
  fileType: string
  fileExt: string
}

// 分享文件夹项
export interface ShareFolderItem {
  id: number
  folderName: string
  fileCount: number
}

// 分享信息
export interface ShareInfo {
  shareCode: string
  shareType: ShareType
  folderName?: string
  viewCount: number
}

// 分享文件列表响应
export interface ShareFilesResponse {
  shareInfo: ShareInfo
  fileList: ShareFileItem[]
  folderList: ShareFolderItem[]
  total: number
  page: number
  size: number
}

// 批量删除响应
export interface BatchDeleteShareResponse {
  successCount: number
  failCount: number
}

// 保存分享文件到云盘请求
export interface SaveShareFilesRequest {
  shareCode: string
  password?: string
  targetFolderId?: number
  saveAll?: boolean
}

// 保存分享文件到云盘响应
export interface SaveShareFilesResponse {
  successCount: number
  failCount: number
  skipCount: number
  errorMessage?: string
}
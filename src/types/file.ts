export interface FileDetail {
  id: number
  fileName: string
  filePath: string
  fileSize: number
  fileSizeStr: string
  fileType: string
  fileExt: string
  fileMd5: string
  folderId: number
  folderName: string
  isStarred: number
  isSecondUpload?: boolean
  createdAt: string
  updatedAt: string
}

export interface FileInfo {
  id: number
  fileName: string
  fileSize: number
  fileSizeStr: string
  fileType: string
  fileExt: string
  folderId: number
  isStarred: number
  createdAt: string
  updatedAt: string
}

export interface FileListResponse {
  list: FileInfo[]
  total: number
  page: number
  size: number
}

export interface CheckFileRequest {
  fileMd5: string
  fileName: string
  fileSize: number
  folderId?: number
}

export interface MoveFileRequest {
  fileIds: number[]
  targetFolderId: number
}

export interface CopyFileRequest {
  fileIds: number[]
  targetFolderId: number
}

export interface RenameFileRequest {
  id: number
  newFileName: string
}

export interface BatchDeleteResponse {
  success: number
  failed: number
}

export interface CopyFileResponse {
  success: number
  failed: number
}

export interface UploadProgress {
  loaded: number
  total: number
  percent: number
}

// ========== 分片上传相关类型 ==========

/**
 * 分片大小，默认5MB
 */
export const CHUNK_SIZE = 5 * 1024 * 1024

/**
 * 并发上传数
 */
export const CONCURRENT_UPLOADS = 3

export interface InitUploadRequest {
  fileName: string
  fileSize: number
  totalChunks: number
  fileMd5: string
  folderId?: number
}

export interface InitUploadResponse {
  uploadId: string
  uploadedChunks: number[]
}

export interface ChunkUploadRequest {
  uploadId: string
  chunkIndex: number
  chunk: Blob
}

export interface MergeRequest {
  uploadId: string
  fileName: string
  folderId?: number
}

export interface ChunkUploadTask {
  index: number
  chunk: Blob
  size: number
  uploaded: boolean
}

// ========== 回收站相关类型 ==========

/**
 * 回收站记录信息
 */
export interface RecycleBinItem {
  id: number
  fileId: number | null
  folderId: number | null
  deleteType: number // 1-文件，2-文件夹
  fileName: string
  originalPath: string
  fileSize: number
  fileSizeStr: string
  parentFolderId: number
  parentFolderName: string
  expireTime: string
  deletedAt: string
  createdAt: string
}

/**
 * 回收站统计信息
 */
export interface RecycleBinStats {
  fileCount: number
  folderCount: number
  totalSize: number
  totalSizeStr: string
  expiringSoonCount: number
}

/**
 * 回收站列表响应
 */
export interface RecycleBinListResponse {
  list: RecycleBinItem[]
  total: number
  page: number
  size: number
  stats: RecycleBinStats
}

/**
 * 恢复文件请求
 */
export interface RecoverFileRequest {
  targetFolderId: number
}

/**
 * 恢复文件响应
 */
export interface RecoverFileResponse {
  success: boolean
  message: string
  fileId?: number
  fileName?: string
  folderId?: number
  folderName?: string
}

/**
 * 清空/清理结果
 */
export interface CleanupResult {
  successCount: number
  failCount: number
}

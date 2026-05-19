import request from './index'
import { ElMessage } from 'element-plus'
import type { ApiResponse } from '@/types'
import type {
  FileDetail,
  FileListResponse,
  CheckFileRequest,
  MoveFileRequest,
  CopyFileRequest,
  RenameFileRequest,
  BatchDeleteResponse,
  CopyFileResponse,
  InitUploadRequest,
  InitUploadResponse,
  MergeRequest,
} from '@/types/file'

export const uploadFile = (
  file: File,
  folderId: number = 0,
  onProgress?: (percent: number) => void
) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('folderId', folderId.toString())

  return request.post<any, ApiResponse<FileDetail>>('/file/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total && progressEvent.total > 0) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        onProgress(percent)
      }
    },
  })
}

/**
 * 初始化分片上传
 */
export const initUpload = (data: InitUploadRequest) => {
  return request.post<any, ApiResponse<InitUploadResponse>>('/file/init-upload', data)
}

/**
 * 上传单个分片
 */
export const uploadChunk = (
  uploadId: string,
  chunkIndex: number,
  chunk: Blob,
  onProgress?: (percent: number) => void
) => {
  const formData = new FormData()
  formData.append('uploadId', uploadId)
  formData.append('chunkIndex', chunkIndex.toString())
  formData.append('chunk', chunk)

  return request.post<any, ApiResponse<void>>('/file/upload-chunk', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total && progressEvent.total > 0) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        onProgress(percent)
      }
    },
  })
}

/**
 * 合并分片
 */
export const mergeChunks = (data: MergeRequest) => {
  return request.post<any, ApiResponse<FileDetail>>('/file/merge', data)
}

/**
 * 获取上传状态（断点续传）
 */
export const getUploadStatus = (uploadId: string) => {
  return request.get<any, ApiResponse<InitUploadResponse>>('/file/upload-status', {
    params: { uploadId },
  })
}

export const checkFile = (data: CheckFileRequest) => {
  return request.post<any, ApiResponse<FileDetail>>('/file/check', data)
}

export const getFileList = (
  folderId: number = 0,
  page: number = 1,
  size: number = 20
) => {
  return request.get<any, ApiResponse<FileListResponse>>('/file/list', {
    params: { folderId, page, size },
  })
}

export const getFileDetail = (fileId: number) => {
  return request.get<any, ApiResponse<FileDetail>>(`/file/${fileId}`)
}

// ==================== 文件下载 ====================

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// 分片下载配置
const CHUNK_SIZE = 2 * 1024 * 1024 // 2MB 每片
const CONCURRENT_DOWNLOADS = 5 // 5 个并发（提升下载速度）
const SMALL_FILE_THRESHOLD = 50 * 1024 * 1024 // 50MB 以下使用普通下载（避免服务器 Range 请求问题）
const MAX_CONCURRENT_DOWNLOADS = 3 // 最大同时下载任务数

// 下载任务状态
export enum DownloadStatus {
  PENDING = 'pending',      // 等待中
  DOWNLOADING = 'downloading', // 下载中
  COMPLETED = 'completed',   // 已完成
  FAILED = 'failed',         // 失败
  CANCELLED = 'cancelled'    // 已取消
}

// 下载任务接口
export interface DownloadTask {
  id: string
  fileName: string
  status: DownloadStatus
  progress: number
  startTime?: number
  endTime?: number
  xhr?: XMLHttpRequest
  cancel?: () => void
}

// 下载任务管理器
class DownloadQueueManager {
  private tasks: Map<string, DownloadTask> = new Map()
  private queue: string[] = [] // 等待队列
  private activeCount: number = 0

  // 添加下载任务
  addTask(taskId: string, fileName: string): DownloadTask {
    const task: DownloadTask = {
      id: taskId,
      fileName,
      status: DownloadStatus.PENDING,
      progress: 0,
      startTime: Date.now()
    }
    this.tasks.set(taskId, task)
    this.queue.push(taskId)
    this.processQueue()
    return task
  }

  // 处理队列
  private processQueue() {
    while (this.queue.length > 0 && this.activeCount < MAX_CONCURRENT_DOWNLOADS) {
      const taskId = this.queue.shift()
      if (taskId) {
        const task = this.tasks.get(taskId)
        if (task && task.status === DownloadStatus.PENDING) {
          task.status = DownloadStatus.DOWNLOADING
          this.activeCount++
        }
      }
    }
  }

  // 更新任务进度
  updateProgress(taskId: string, progress: number) {
    const task = this.tasks.get(taskId)
    if (task) {
      task.progress = progress
    }
  }

  // 完成任务
  completeTask(taskId: string) {
    const task = this.tasks.get(taskId)
    if (task) {
      task.status = DownloadStatus.COMPLETED
      task.endTime = Date.now()
      this.activeCount--
      this.processQueue()
    }
  }

  // 任务失败
  failTask(taskId: string) {
    const task = this.tasks.get(taskId)
    if (task) {
      task.status = DownloadStatus.FAILED
      task.endTime = Date.now()
      this.activeCount--
      this.processQueue()
    }
  }

  // 取消任务
  cancelTask(taskId: string) {
    const task = this.tasks.get(taskId)
    if (task) {
      if (task.status === DownloadStatus.PENDING) {
        // 从队列中移除
        const index = this.queue.indexOf(taskId)
        if (index > -1) {
          this.queue.splice(index, 1)
        }
        task.status = DownloadStatus.CANCELLED
        // 不删除任务，保留在列表中供查看
        // this.tasks.delete(taskId)
      } else if (task.status === DownloadStatus.DOWNLOADING) {
        // 取消正在下载的任务
        if (task.cancel) {
          task.cancel()
        }
        if (task.xhr) {
          task.xhr.abort()
        }
        task.status = DownloadStatus.CANCELLED
        task.endTime = Date.now()
        this.activeCount--
        // 不删除任务，保留在列表中供查看
        // this.tasks.delete(taskId)
        this.processQueue()
      }
    }
  }

  // 获取任务
  getTask(taskId: string): DownloadTask | undefined {
    return this.tasks.get(taskId)
  }

  // 获取所有任务
  getAllTasks(): DownloadTask[] {
    return Array.from(this.tasks.values())
  }

  // 获取活跃任务数
  getActiveCount(): number {
    return this.activeCount
  }

  // 获取队列长度
  getQueueLength(): number {
    return this.queue.length
  }

  // 清除已完成和已取消的任务
  clearCompleted() {
    const toDelete: string[] = []
    this.tasks.forEach((task, taskId) => {
      if (task.status === DownloadStatus.COMPLETED || task.status === DownloadStatus.CANCELLED) {
        toDelete.push(taskId)
      }
    })
    toDelete.forEach(taskId => this.tasks.delete(taskId))
  }
}

// 全局下载任务管理器实例
export const downloadQueueManager = new DownloadQueueManager()

/**
 * 创建下载进度条（支持多任务）
 */
function createDownloadProgress(taskId: string, fileName: string): { 
  update: (percent: number, status?: string) => void
  remove: () => void
  setCancelHandler: (handler: () => void) => void
} {
  // 检查是否已存在该任务的进度条
  let container = document.getElementById(`download-progress-${taskId}`)
  
  if (!container) {
    container = document.createElement('div')
    container.id = `download-progress-${taskId}`
    container.className = 'download-progress-item'
    container.style.cssText = `
      position: fixed;
      right: 20px;
      width: 320px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      padding: 16px 20px;
      z-index: 9999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin-bottom: 10px;
      transition: all 0.3s ease;
    `

    container.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#409EFF">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
          </svg>
          <span style="font-size: 14px; font-weight: 500; color: #303133;">文件下载</span>
        </div>
        <span class="download-percent-text" style="font-size: 14px; color: #409EFF; font-weight: 600;">0%</span>
      </div>
      <div style="font-size: 12px; color: #909399; margin-bottom: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
        ${fileName}
      </div>
      <div style="width: 100%; height: 6px; background: #EBEEF5; border-radius: 3px; overflow: hidden;">
        <div class="download-progress-bar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #409EFF, #67C23A); transition: width 0.3s ease; border-radius: 3px;"></div>
      </div>
      <div style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 11px; color: #C0C4CC;">
        <span class="download-status-text">准备下载...</span>
        <span class="download-cancel-btn" style="cursor: pointer; color: #F56C6C;">取消</span>
      </div>
    `

    document.body.appendChild(container)
  }

  const progressBar = container.querySelector('.download-progress-bar') as HTMLElement
  const percentText = container.querySelector('.download-percent-text') as HTMLElement
  const statusText = container.querySelector('.download-status-text') as HTMLElement
  const cancelBtn = container.querySelector('.download-cancel-btn') as HTMLElement

  let cancelHandler: (() => void) | null = null

  cancelBtn.onclick = () => {
    if (cancelHandler) {
      cancelHandler()
    }
  }

  return {
    update(percent: number, status?: string) {
      progressBar.style.width = `${percent}%`
      percentText.textContent = `${percent}%`
      if (status) {
        statusText.textContent = status
      } else {
        if (percent < 10) {
          statusText.textContent = '正在打包...'
        } else if (percent < 100) {
          statusText.textContent = '正在下载...'
        } else {
          statusText.textContent = '下载完成'
        }
      }
    },
    remove() {
      container.style.transition = 'opacity 0.3s ease, transform 0.3s ease'
      container.style.opacity = '0'
      container.style.transform = 'translateX(100%)'
      setTimeout(() => container.remove(), 300)
    },
    setCancelHandler(handler: () => void) {
      cancelHandler = handler
    }
  }
}

/**
 * 触发浏览器下载
 */
function triggerDownload(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)
}

/**
 * 获取文件大小（通过 HEAD 请求）
 */
async function getFileSize(fileId: number, token: string): Promise<number | null> {
  try {
    const response = await fetch(`${BASE_URL}/file/download/${fileId}`, {
      method: 'HEAD',
      headers: { Authorization: `Bearer ${token}` }
    })
    const contentLength = response.headers.get('Content-Length')
    return contentLength ? parseInt(contentLength, 10) : null
  } catch {
    return null
  }
}

/**
 * 下载单个分片
 */
function downloadChunk(
  fileId: number,
  start: number,
  end: number,
  token: string,
  signal?: AbortSignal
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const url = `${BASE_URL}/file/download/${fileId}`

    xhr.open('GET', url, true)
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('Range', `bytes=${start}-${end}`)
    xhr.responseType = 'blob'

    // 监听取消信号
    if (signal) {
      signal.addEventListener('abort', () => {
        xhr.abort()
        reject(new DOMException('The operation was aborted.', 'AbortError'))
      })
    }

    xhr.onload = function () {
      if (this.status === 200 || this.status === 206) {
        resolve(this.response)
      } else {
        reject(new Error(`分片下载失败: ${this.status}`))
      }
    }

    xhr.onerror = () => reject(new Error('网络错误'))
    xhr.ontimeout = () => reject(new Error('下载超时'))

    xhr.send()
  })
}

/**
 * 并发控制下载分片
 */
async function downloadChunksWithConcurrency(
  fileId: number,
  chunks: { index: number; start: number; end: number }[],
  token: string,
  onProgress?: (percent: number) => void,
  signal?: AbortSignal
): Promise<Blob[]> {
  const results: Blob[] = new Array(chunks.length)
  let completed = 0
  const totalChunks = chunks.length

  // 立即显示初始进度（1%），让用户知道下载已开始
  if (onProgress && totalChunks > 0) {
    onProgress(1)
  }

  return new Promise((resolve, reject) => {
    let currentIndex = 0

    const downloadNext = () => {
      if (currentIndex >= totalChunks) {
        return
      }

      const chunk = chunks[currentIndex]
      const chunkIndex = currentIndex
      currentIndex++

      downloadChunk(fileId, chunk.start, chunk.end, token, signal)
        .then((blob) => {
          results[chunkIndex] = blob
          completed++
          if (onProgress) {
            // 进度从 1% 到 99%，留 1% 给合并操作
            const percent = Math.min(99, Math.round((completed / totalChunks) * 98) + 1)
            onProgress(percent)
          }
          // 如果全部完成，resolve Promise
          if (completed === totalChunks) {
            resolve(results)
          } else {
            // 继续下载下一个分片
            downloadNext()
          }
        })
        .catch((error) => {
          reject(error)
        })
    }

    // 启动并发下载
    const concurrency = Math.min(CONCURRENT_DOWNLOADS, totalChunks)
    for (let i = 0; i < concurrency; i++) {
      downloadNext()
    }
  })
}

/**
 * 合并下载分片为完整 Blob
 */
function mergeDownloadChunks(chunks: Blob[]): Blob {
  // 按照分片顺序合并
  return new Blob(chunks, { type: 'application/octet-stream' })
}

/**
 * 分片并发下载单个文件
 */
async function chunkedDownload(
  fileId: number,
  fileName: string,
  fileSize: number,
  token: string,
  onProgress?: (percent: number) => void,
  signal?: AbortSignal
): Promise<void> {
  // 计算分片信息
  const chunkCount = Math.ceil(fileSize / CHUNK_SIZE)
  const chunks: { index: number; start: number; end: number }[] = []

  for (let i = 0; i < chunkCount; i++) {
    const start = i * CHUNK_SIZE
    const end = Math.min(start + CHUNK_SIZE - 1, fileSize - 1)
    chunks.push({ index: i, start, end })
  }

  // 监听取消信号
  if (signal) {
    signal.addEventListener('abort', () => {
      throw new DOMException('The operation was aborted.', 'AbortError')
    })
  }

  // 并发下载分片
  const chunkBlobs = await downloadChunksWithConcurrency(fileId, chunks, token, onProgress, signal)

  // 合并分片
  const blob = mergeDownloadChunks(chunkBlobs)

  // 触发下载
  triggerDownload(blob, fileName)
}

/**
 * 普通下载（用于小文件）
 */
function normalDownload(
  fileId: number,
  fileName: string,
  token: string,
  onProgress?: (percent: number) => void,
  signal?: AbortSignal
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const url = `${BASE_URL}/file/download/${fileId}`

    xhr.open('GET', url, true)
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.responseType = 'blob'

    // 监听取消信号
    if (signal) {
      signal.addEventListener('abort', () => {
        xhr.abort()
        reject(new DOMException('The operation was aborted.', 'AbortError'))
      })
    }

    if (onProgress) {
      xhr.onprogress = (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100))
        }
      }
    }

    xhr.onload = function () {
      if (this.status === 200) {
        const blob = this.response
        triggerDownload(blob, fileName)
        resolve()
      } else {
        reject(new Error(`下载失败: ${this.status}`))
      }
    }

    xhr.onerror = () => reject(new Error('网络错误'))
    xhr.ontimeout = () => reject(new Error('下载超时'))

    xhr.send()
  })
}

/**
 * 下载单个文件（支持分片并发下载和断点续传）
 * - 大文件（>10MB）: 分片并发下载
 * - 小文件: 普通下载
 */
export const downloadFile = async (
  fileId: number,
  fileName: string,
  options?: { fileSize?: number; onProgress?: (percent: number) => void }
): Promise<void> => {
  // 生成任务 ID
  const taskId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  // 添加到任务队列
  const task = downloadQueueManager.addTask(taskId, fileName)
  
  const token = localStorage.getItem('accessToken') || ''
  
  // 创建 AbortController 用于取消请求
  const abortController = new AbortController()
  
  // 设置取消处理函数
  task.cancel = () => {
    abortController.abort()
  }

  try {
    // 获取文件大小
    let fileSize = options?.fileSize
    if (!fileSize) {
      fileSize = await getFileSize(fileId, token)
    }

    if (!fileSize) {
      // 无法获取文件大小，使用普通下载
      await normalDownload(fileId, fileName, token, (percent) => {
        downloadQueueManager.updateProgress(taskId, percent)
        options?.onProgress?.(percent)
      }, abortController.signal)
      downloadQueueManager.completeTask(taskId)
      ElMessage.success({ message: '下载完成', duration: 2000 })
      return
    }

    if (fileSize <= SMALL_FILE_THRESHOLD) {
      // 小文件使用普通下载
      await normalDownload(fileId, fileName, token, (percent) => {
        downloadQueueManager.updateProgress(taskId, percent)
        options?.onProgress?.(percent)
      }, abortController.signal)
      downloadQueueManager.completeTask(taskId)
      ElMessage.success({ message: '下载完成', duration: 2000 })
    } else {
      // 大文件使用分片并发下载
      await chunkedDownload(fileId, fileName, fileSize, token, (percent) => {
        downloadQueueManager.updateProgress(taskId, percent)
        options?.onProgress?.(percent)
      }, abortController.signal)
      downloadQueueManager.completeTask(taskId)
      ElMessage.success({ message: '下载完成', duration: 2000 })
    }
  } catch (error: any) {
    if (error.name === 'AbortError') {
      // 用户取消
      downloadQueueManager.cancelTask(taskId)
      ElMessage.warning('下载已取消')
    } else {
      downloadQueueManager.failTask(taskId)
      ElMessage.error(error.message || '下载失败，请重试')
    }
  }
}

/**
 * 批量下载文件（打包为ZIP）
 */
export const batchDownloadFiles = async (fileIds: number[]): Promise<void> => {
  if (fileIds.length === 0) {
    ElMessage.warning('请选择要下载的文件')
    return
  }

  if (fileIds.length > 100) {
    ElMessage.warning('批量下载文件数量不能超过100个')
    return
  }

  // 生成任务 ID
  const taskId = `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  const fileName = `批量文件(${fileIds.length}个).zip`

  // 添加到任务队列
  const task = downloadQueueManager.addTask(taskId, fileName)

  const token = localStorage.getItem('accessToken') || ''
  const url = `${BASE_URL}/file/batch-download`

  const xhr = new XMLHttpRequest()
  xhr.open('POST', url, true)
  xhr.setRequestHeader('Content-Type', 'application/json')
  xhr.setRequestHeader('Authorization', `Bearer ${token}`)
  xhr.responseType = 'blob'

  // 将 XHR 实例绑定到任务
  task.xhr = xhr

  // 创建进度条
  const progress = createDownloadProgress(taskId, fileName)
  progress.update(0)

  let downloadStarted = false
  let simulatedProgress = 0
  let simulationTimer: number | null = null

  // 模拟进度：在服务器打包期间，缓慢增长到 50%
  const startSimulation = () => {
    simulationTimer = window.setInterval(() => {
      if (!downloadStarted && simulatedProgress < 50) {
        // 越接近 50% 增长越慢，营造真实感
        const increment = Math.max(0.5, (50 - simulatedProgress) / 20)
        simulatedProgress += increment
        progress.update(Math.round(simulatedProgress))
        downloadQueueManager.updateProgress(taskId, Math.round(simulatedProgress))
      }
    }, 200)
  }

  startSimulation()

  // 设置取消处理
  progress.setCancelHandler(() => {
    downloadQueueManager.cancelTask(taskId)
  })
  task.cancel = () => {
    if (simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }
    progress.remove()
  }

  xhr.onprogress = (e) => {
    if (e.lengthComputable && e.total > 0) {
      if (!downloadStarted) {
        // 第一次接收到数据，停止模拟进度
        downloadStarted = true
        if (simulationTimer) {
          clearInterval(simulationTimer)
          simulationTimer = null
        }
      }
      // 真实进度：从当前模拟进度平滑过渡到 100%
      const realPercent = Math.round((e.loaded / e.total) * 100)
      // 确保真实进度不低于模拟进度
      const finalPercent = Math.max(realPercent, Math.round(simulatedProgress))
      const clampedPercent = Math.min(100, finalPercent)
      progress.update(clampedPercent)
      downloadQueueManager.updateProgress(taskId, clampedPercent)
    }
  }

  xhr.onload = function () {
    // 清理模拟进度定时器
    if (simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }

    if (this.status === 200) {
      const blob = this.response
      if (blob.size === 0) {
        downloadQueueManager.failTask(taskId)
        progress.remove()
        ElMessage.warning('文件为空，无法下载')
        return
      }
      const timestamp = new Date().getTime()
      progress.update(100)
      downloadQueueManager.completeTask(taskId)
      triggerDownload(blob, `files_${timestamp}.zip`)
      ElMessage.success({ message: '打包完成', duration: 2000 })
      setTimeout(() => progress.remove(), 1500)
    } else if (this.status === 400) {
      downloadQueueManager.failTask(taskId)
      progress.remove()
      ElMessage.error('批量下载文件数量不能超过100个')
    } else {
      downloadQueueManager.failTask(taskId)
      progress.remove()
      ElMessage.error('下载失败，请重试')
    }
  }

  xhr.onerror = function () {
    if (simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }
    downloadQueueManager.failTask(taskId)
    progress.remove()
    ElMessage.error('网络连接失败，请检查网络')
  }

  xhr.onabort = function () {
    if (simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }
    downloadQueueManager.cancelTask(taskId)
    progress.remove()
    ElMessage.warning('下载已取消')
  }

  xhr.ontimeout = function () {
    if (simulationTimer) {
      clearInterval(simulationTimer)
      simulationTimer = null
    }
    downloadQueueManager.failTask(taskId)
    progress.remove()
    ElMessage.error('下载超时，请稍后重试')
  }

  xhr.send(JSON.stringify({ ids: fileIds }))
}

// ==================== 其他文件操作 ====================

export const deleteFile = (fileId: number) => {
  return request.delete<any, ApiResponse<void>>(`/file/${fileId}`)
}

export const batchDeleteFiles = (ids: number[]) => {
  return request.delete<any, ApiResponse<BatchDeleteResponse>>('/file/batch', {
    data: { ids },
  })
}

export const moveFile = (data: MoveFileRequest) => {
  return request.put<any, ApiResponse<void>>('/file/move', data)
}

export const copyFile = (data: CopyFileRequest) => {
  return request.post<any, ApiResponse<CopyFileResponse>>('/file/copy', data)
}

export const renameFile = (data: RenameFileRequest) => {
  return request.put<any, ApiResponse<FileDetail>>('/file/rename', data)
}

export const toggleStar = (fileId: number) => {
  return request.post<any, ApiResponse<FileDetail>>(`/file/star/${fileId}`)
}

export const getStarredFiles = (page: number = 1, size: number = 20) => {
  return request.get<any, ApiResponse<FileListResponse>>('/file/stars', {
    params: { page, size },
  })
}

export const searchFiles = (
  keyword: string,
  folderId: number = 0,
  page: number = 1,
  size: number = 20
) => {
  return request.get<any, ApiResponse<FileListResponse>>('/file/search', {
    params: { keyword, folderId, page, size },
  })
}

export const getRecentFiles = (size: number = 10) => {
  return request.get<any, ApiResponse<FileListResponse>>('/file/recent', {
    params: { size },
  })
}

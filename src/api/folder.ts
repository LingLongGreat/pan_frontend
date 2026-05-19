import request from './index'
import { ElMessage } from 'element-plus'
import type { ApiResponse } from '@/types'
import { downloadQueueManager, DownloadStatus } from './file'

// ========== 文件夹相关类型 ==========

export interface FolderInfo {
  id: number
  folderName: string
  parentId: number
  isStarred: number
  createdAt: string
  updatedAt: string
}

export interface FolderDetail extends FolderInfo {
  folderPath: string
}

export interface FolderListResponse {
  list: FolderInfo[]
  total: number
  page: number
  size: number
}

export interface FolderTreeNode {
  id: number
  name: string
  children?: FolderTreeNode[]
}

export interface BreadcrumbItem {
  id: number
  name: string
  folderPath: string
}

// ========== 请求类型 ==========

export interface CreateFolderRequest {
  folderName: string
  parentId?: number
}

export interface MoveFolderRequest {
  folderId: number
  targetParentId: number
}

export interface RenameFolderRequest {
  id: number
  newFolderName: string
}

export interface BatchDeleteRequest {
  ids: number[]
}

// ========== API 函数 ==========

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

/**
 * 创建文件夹
 */
export const createFolder = (data: CreateFolderRequest) => {
  return request.post<any, ApiResponse<FolderDetail>>('/folder/create', data)
}

/**
 * 获取文件夹列表
 */
export const getFolderList = (
  parentId: number = 0,
  page: number = 1,
  size: number = 20
) => {
  return request.get<any, ApiResponse<FolderListResponse>>('/folder/list', {
    params: { parentId, page, size },
  })
}

/**
 * 获取文件夹详情
 */
export const getFolderDetail = (folderId: number) => {
  return request.get<any, ApiResponse<FolderDetail>>(`/folder/${folderId}`)
}

/**
 * 删除文件夹
 */
export const deleteFolder = (folderId: number) => {
  return request.delete<any, ApiResponse<void>>(`/folder/${folderId}`)
}

/**
 * 批量删除文件夹
 */
export const batchDeleteFolders = (ids: number[]) => {
  return request.delete<any, ApiResponse<{ success: number; failed: number }>>('/folder/batch', {
    data: { ids },
  })
}

/**
 * 移动文件夹
 */
export const moveFolder = (data: MoveFolderRequest) => {
  return request.put<any, ApiResponse<void>>('/folder/move', data)
}

/**
 * 重命名文件夹
 */
export const renameFolder = (data: RenameFolderRequest) => {
  return request.put<any, ApiResponse<FolderDetail>>('/folder/rename', data)
}

/**
 * 收藏/取消收藏文件夹
 */
export const toggleFolderStar = (folderId: number) => {
  return request.post<any, ApiResponse<FolderDetail>>(`/folder/star/${folderId}`)
}

/**
 * 获取收藏的文件夹列表
 */
export const getStarredFolders = (
  page: number = 1,
  size: number = 20
) => {
  return request.get<any, ApiResponse<FolderListResponse>>('/folder/stars', {
    params: { page, size },
  })
}

/**
 * 搜索文件夹
 */
export const searchFolders = (
  keyword: string,
  parentId: number = 0,
  page: number = 1,
  size: number = 20
) => {
  return request.get<any, ApiResponse<FolderListResponse>>('/folder/search', {
    params: { keyword, parentId, page, size },
  })
}

/**
 * 获取面包屑导航
 */
export const getBreadcrumb = (folderId: number = 0) => {
  return request.get<any, ApiResponse<{ breadcrumbs: BreadcrumbItem[] }>>(`/folder/breadcrumb/${folderId}`)
}

/**
 * 获取文件夹树
 */
export const getFolderTree = () => {
  return request.get<any, ApiResponse<{ tree: FolderTreeNode[] }>>('/folder/tree')
}

// ==================== 文件夹下载 ====================

// 下载进度条管理（支持多任务）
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
          <span style="font-size: 14px; font-weight: 500; color: #303133;">文件夹打包</span>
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
        <span class="download-status-text">正在打包...</span>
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
          statusText.textContent = '打包完成'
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
 * 下载文件夹（递归打包为ZIP）
 */
export const downloadFolder = (folderId: number, folderName: string) => {
  // 生成任务 ID
  const taskId = `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  const fileName = `${folderName}.zip`

  // 添加到任务队列
  const task = downloadQueueManager.addTask(taskId, fileName)

  const token = localStorage.getItem('accessToken') || ''
  const url = `${BASE_URL}/folder/download/${folderId}`

  const xhr = new XMLHttpRequest()
  xhr.open('GET', url, true)
  xhr.setRequestHeader('Authorization', token ? `Bearer ${token}` : '')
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
        ElMessage.warning('文件夹为空，无法下载')
        return
      }
      progress.update(100)
      downloadQueueManager.completeTask(taskId)
      triggerDownload(blob, `${folderName}.zip`)
      ElMessage.success({ message: '打包完成', duration: 2000 })
      setTimeout(() => progress.remove(), 1500)
    } else if (this.status === 404) {
      downloadQueueManager.failTask(taskId)
      progress.remove()
      ElMessage.error('文件夹不存在')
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

  xhr.send()
}

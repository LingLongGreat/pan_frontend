import request from './index'
import { ElMessage } from 'element-plus'
import type { ApiResponse } from '@/types'
import type {
  CreateShareRequest,
  CreateShareResponse,
  ShareListResponse,
  ShareDetailResponse,
  UpdateShareRequest,
  UpdateShareResponse,
  AccessShareRequest,
  ShareAccessResponse,
  ShareFilesResponse,
  BatchDeleteShareResponse,
  SaveShareFilesResponse,
  SaveShareFilesRequest,
} from '@/types/share'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// 下载进度条管理（与 file.ts 保持一致）
function createDownloadProgress(fileName: string): { update: (percent: number) => void; remove: () => void } {
  const existing = document.getElementById('download-progress-container')
  if (existing) existing.remove()

  const container = document.createElement('div')
  container.id = 'download-progress-container'
  container.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    width: 320px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    padding: 16px 20px;
    z-index: 9999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `

  container.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#409EFF">
          <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
        </svg>
        <span style="font-size: 14px; font-weight: 500; color: #303133;">分享文件下载</span>
      </div>
      <span id="download-percent-text" style="font-size: 14px; color: #409EFF; font-weight: 600;">0%</span>
    </div>
    <div style="font-size: 12px; color: #909399; margin-bottom: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
      ${fileName}
    </div>
    <div style="width: 100%; height: 6px; background: #EBEEF5; border-radius: 3px; overflow: hidden;">
      <div id="download-progress-bar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #409EFF, #67C23A); transition: width 0.3s ease; border-radius: 3px;"></div>
    </div>
    <div style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 11px; color: #C0C4CC;">
      <span id="download-status-text">下载中...</span>
      <span id="download-cancel-btn" style="cursor: pointer; color: #F56C6C;">取消</span>
    </div>
  `

  document.body.appendChild(container)

  const progressBar = container.querySelector('#download-progress-bar') as HTMLElement
  const percentText = container.querySelector('#download-percent-text') as HTMLElement
  const statusText = container.querySelector('#download-status-text') as HTMLElement

  return {
    update(percent: number) {
      progressBar.style.width = `${percent}%`
      percentText.textContent = `${percent}%`
      if (percent < 100) {
        statusText.textContent = '下载中...'
      } else {
        statusText.textContent = '下载完成'
      }
    },
    remove() {
      container.style.transition = 'opacity 0.3s ease'
      container.style.opacity = '0'
      setTimeout(() => container.remove(), 300)
    }
  }
}

/**
 * 创建分享
 */
export const createShare = (data: CreateShareRequest) => {
  return request.post<any, ApiResponse<CreateShareResponse>>('/share/create', data)
}

/**
 * 获取我的分享列表
 */
export const getMyShares = (page: number = 1, size: number = 10) => {
  return request.get<any, ApiResponse<ShareListResponse>>('/share/list', {
    params: { page, size },
  })
}

/**
 * 获取分享详情
 */
export const getShareDetail = (shareId: number) => {
  return request.get<any, ApiResponse<ShareDetailResponse>>(`/share/${shareId}`)
}

/**
 * 更新分享
 */
export const updateShare = (shareId: number, data: UpdateShareRequest) => {
  return request.put<any, ApiResponse<UpdateShareResponse>>(`/share/${shareId}`, data)
}

/**
 * 删除分享
 */
export const deleteShare = (shareId: number) => {
  return request.delete<any, ApiResponse<void>>(`/share/${shareId}`)
}

/**
 * 批量删除分享
 */
export const batchDeleteShares = (shareIds: number[]) => {
  return request.delete<any, ApiResponse<BatchDeleteShareResponse>>('/share/batch', {
    data: { ids: shareIds },
  })
}

/**
 * 访问分享（验证分享码和密码）
 */
export const accessShare = (data: AccessShareRequest) => {
  return request.post<any, ApiResponse<ShareAccessResponse>>('/share/access', data)
}

/**
 * 获取分享的文件列表
 */
export const getShareFiles = (
  shareCode: string,
  password?: string,
  page: number = 1,
  size: number = 20,
  folderId?: number
) => {
  return request.get<any, ApiResponse<ShareFilesResponse>>(`/share/${shareCode}/files`, {
    params: { password, page, size, folderId },
  })
}

/**
 * 下载分享文件
 */
export const downloadShareFile = (
  shareCode: string,
  fileId: number,
  fileName: string,
  password?: string,
  onProgress?: (percent: number) => void
) => {
  const token = localStorage.getItem('accessToken') || ''
  let url = `${BASE_URL}/share/download/${shareCode}/${fileId}`
  if (password) {
    url += `?password=${encodeURIComponent(password)}`
  }

  const xhr = new XMLHttpRequest()
  xhr.open('GET', url, true)
  if (token) {
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
  }
  xhr.responseType = 'blob'

  // 创建进度条
  const progress = createDownloadProgress(fileName)
  progress.update(0)

  xhr.onprogress = (e) => {
    if (e.lengthComputable && e.total > 0) {
      const percent = Math.round((e.loaded / e.total) * 100)
      progress.update(percent)
      onProgress?.(percent)
    }
  }

  xhr.onload = function () {
    if (this.status === 200) {
      const blob = this.response
      if (blob.size === 0) {
        progress.remove()
        ElMessage.warning('文件为空')
        return
      }
      progress.update(100)
      triggerDownload(blob, fileName)
      ElMessage.success({ message: '下载完成', duration: 2000 })
      setTimeout(() => progress.remove(), 1500)
    } else if (this.status === 401) {
      progress.remove()
      ElMessage.error('密码错误')
    } else if (this.status === 404) {
      progress.remove()
      ElMessage.error('文件不存在或分享已失效')
    } else {
      progress.remove()
      ElMessage.error('下载失败')
    }
  }

  xhr.onerror = function () {
    progress.remove()
    ElMessage.error('网络错误，下载失败')
  }

  xhr.onabort = function () {
    progress.remove()
    ElMessage.warning('下载已取消')
  }

  xhr.ontimeout = function () {
    progress.remove()
    ElMessage.error('下载超时')
  }

  xhr.send()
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
 * 保存分享文件到云盘
 */
export const saveShareFiles = (data: SaveShareFilesRequest) => {
  return request.post<any, ApiResponse<SaveShareFilesResponse>>('/share/save', data)
}
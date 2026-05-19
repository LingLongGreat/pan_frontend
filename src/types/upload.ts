/**
 * 上传任务相关类型定义
 */

// 上传任务状态
export enum UploadStatus {
  PENDING = 'pending',
  UPLOADING = 'uploading',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

// 上传任务接口
export interface UploadTask {
  id: string
  fileName: string
  fileSize: number
  sizeStr: string
  progress: number
  status: UploadStatus
  file?: File
  abortController?: AbortController
  createdAt: number
  updatedAt: number
}

// 上传任务面板暴露的方法
export interface UploadTaskPanelExpose {
  createTask: (file: File) => UploadTask
  updateTaskProgress: (taskId: string, progress: number, status?: UploadStatus) => void
  completeTask: (taskId: string) => void
  failTask: (taskId: string) => void
  cancelTask: (taskId: string) => Promise<void>
  getAllTasks: () => UploadTask[]
  show: () => void
  hide: () => void
}

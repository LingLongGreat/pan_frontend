import { defineStore } from 'pinia'
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 上传任务接口
export interface UploadTask {
  id: string
  fileName: string
  fileSize: number
  sizeStr: string
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'failed' | 'cancelled'
  file?: File
  abortController?: AbortController
  createdAt: number
  updatedAt: number
}

export const useUploadTaskStore = defineStore('uploadTask', () => {
  // 任务列表 - 使用 shallowRef 避免深层响应式，提高性能
  const tasks = ref<UploadTask[]>([])

  // 计算属性
  const activeCount = computed(() => {
    return tasks.value.filter(t => 
      t.status === 'uploading' || t.status === 'pending'
    ).length
  })

  const completedCount = computed(() => {
    return tasks.value.filter(t => t.status === 'completed').length
  })

  // 创建任务
  const createTask = (file: File): UploadTask => {
    const task: UploadTask = {
      id: `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      fileName: file.name,
      fileSize: file.size,
      sizeStr: formatFileSize(file.size),
      progress: 0,
      status: 'pending',
      file,
      abortController: new AbortController(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    
    tasks.value.unshift(task)
    return task
  }

  // 更新任务进度
  const updateTaskProgress = (taskId: string, progress: number, status?: string) => {
    const index = tasks.value.findIndex(t => t.id === taskId)
    if (index !== -1) {
      // 创建新对象以触发响应式更新
      const updatedTask = {
        ...tasks.value[index],
        progress: Math.min(100, Math.max(0, progress)),
        updatedAt: Date.now()
      }
      if (status) {
        updatedTask.status = status as any
      }
      
      // 替换数组中的元素
      tasks.value.splice(index, 1, updatedTask)
    }
  }

  // 完成任务
  const completeTask = (taskId: string) => {
    const index = tasks.value.findIndex(t => t.id === taskId)
    if (index !== -1) {
      tasks.value[index] = {
        ...tasks.value[index],
        progress: 100,
        status: 'completed',
        updatedAt: Date.now()
      }
    }
  }

  // 失败任务
  const failTask = (taskId: string) => {
    const index = tasks.value.findIndex(t => t.id === taskId)
    if (index !== -1) {
      tasks.value[index] = {
        ...tasks.value[index],
        status: 'failed',
        updatedAt: Date.now()
      }
    }
  }

  // 取消任务
  const cancelTask = async (taskId: string) => {
    try {
      await ElMessageBox.confirm('确定要取消此上传任务吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      
      const index = tasks.value.findIndex(t => t.id === taskId)
      if (index !== -1) {
        // 先中止请求
        const task = tasks.value[index]
        task.abortController?.abort()
        
        // 然后更新状态（创建新对象）
        tasks.value[index] = {
          ...task,
          status: 'cancelled',
          updatedAt: Date.now()
        }
        ElMessage.success('已取消上传')
      }
    } catch {
      // 用户取消
    }
  }

  // 清除已完成任务
  const clearCompleted = () => {
    tasks.value = tasks.value.filter(t => t.status !== 'completed')
    ElMessage.success('已清除已完成任务')
  }

  // 获取所有任务
  const getAllTasks = () => tasks.value

  // 格式化文件大小
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  return {
    tasks,
    activeCount,
    completedCount,
    createTask,
    updateTaskProgress,
    completeTask,
    failTask,
    cancelTask,
    clearCompleted,
    getAllTasks
  }
})

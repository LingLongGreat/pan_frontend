<template>
  <transition name="slide-fade">
    <div v-if="visible" class="thunder-download-panel">
      <!-- 面板头部 -->
      <div class="panel-header">
        <div class="header-left">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#409EFF">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
          </svg>
          <span class="panel-title">下载任务</span>
          <span class="task-count">{{ activeCount }}个进行中</span>
        </div>
        <div class="header-right">
          <el-button link size="small" @click="clearCompleted" v-if="completedCount > 0">
            清除已完成
          </el-button>
          <el-icon class="close-btn" @click="closePanel"><Close /></el-icon>
        </div>
      </div>

      <!-- 任务列表 -->
      <div class="task-list">
        <div v-if="tasks.length === 0" class="empty-state">
          <el-empty description="暂无下载任务" :image-size="60" />
        </div>

        <div
          v-for="task in tasks"
          :key="task.id"
          class="task-item"
          :class="`task-${task.status}`"
        >
          <!-- 任务图标和名称 -->
          <div class="task-main">
            <div class="task-icon">
              <el-icon :size="20" color="#409EFF">
                <Document />
              </el-icon>
            </div>
            <div class="task-content">
              <div class="task-name">{{ task.fileName }}</div>
              <div class="task-info">
                <span class="task-status-text">{{ getStatusText(task.status) }}</span>
                <span v-if="task.startTime" class="task-time">{{ formatTime(task.startTime) }}</span>
              </div>
            </div>
          </div>

          <!-- 进度条和操作 -->
          <div class="task-progress-section">
            <div class="progress-wrapper">
              <el-progress
                :percentage="task.progress"
                :status="getProgressStatus(task.status)"
                :stroke-width="4"
                :show-text="false"
              />
              <span class="progress-text">{{ task.progress }}%</span>
            </div>
            
            <div class="task-actions">
              <el-button
                v-if="task.status === 'downloading' || task.status === 'pending'"
                type="danger"
                size="small"
                link
                @click="cancelTask(task.id)"
              >
                取消
              </el-button>
              <el-icon
                v-if="task.status === 'completed'"
                class="success-icon"
                color="#67C23A"
              >
                <CircleCheck />
              </el-icon>
              <el-button
                v-if="task.status === 'failed'"
                type="warning"
                size="small"
                link
                @click="retryTask(task)"
              >
                重试
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Close, Document, CircleCheck } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { downloadQueueManager, DownloadStatus, type DownloadTask } from '@/api/file'

const emit = defineEmits(['close'])

// 面板可见性
const visible = ref(false)

// 任务列表
const tasks = ref<DownloadTask[]>([])

// 定时器
let updateTimer: number | null = null

// 计算属性
const activeCount = computed(() => {
  return tasks.value.filter(t => 
    t.status === DownloadStatus.DOWNLOADING || t.status === DownloadStatus.PENDING
  ).length
})

const completedCount = computed(() => {
  return tasks.value.filter(t => t.status === DownloadStatus.COMPLETED).length
})

// 关闭面板
const closePanel = () => {
  visible.value = false
  emit('close')
}

// 获取状态文本
const getStatusText = (status: DownloadStatus): string => {
  const statusMap: Record<DownloadStatus, string> = {
    [DownloadStatus.PENDING]: '等待中',
    [DownloadStatus.DOWNLOADING]: '下载中',
    [DownloadStatus.COMPLETED]: '已完成',
    [DownloadStatus.FAILED]: '失败',
    [DownloadStatus.CANCELLED]: '已取消'
  }
  return statusMap[status] || '未知'
}

// 获取进度条状态
const getProgressStatus = (status: DownloadStatus): '' | 'success' | 'exception' | 'warning' => {
  switch (status) {
    case DownloadStatus.COMPLETED:
      return 'success'
    case DownloadStatus.FAILED:
      return 'exception'
    case DownloadStatus.CANCELLED:
      return 'warning'
    default:
      return ''
  }
}

// 格式化时间
const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  } else {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
}

// 取消任务
const cancelTask = async (taskId: string) => {
  try {
    await ElMessageBox.confirm('确定要取消此下载任务吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    downloadQueueManager.cancelTask(taskId)
    ElMessage.success('已取消下载')
    updateTasks()
  } catch {
    // 用户取消
  }
}

// 重试任务
const retryTask = (task: DownloadTask) => {
  ElMessage.info('重试功能开发中...')
}

// 清除已完成任务
const clearCompleted = () => {
  downloadQueueManager.clearCompleted()
  updateTasks()
  ElMessage.success('已清除已完成任务')
}

// 更新任务列表
const updateTasks = () => {
  tasks.value = downloadQueueManager.getAllTasks()
}

// 显示面板
const show = () => {
  visible.value = true
}

// 隐藏面板
const hide = () => {
  visible.value = false
}

// 暴露方法
defineExpose({
  show,
  hide
})

// 生命周期
onMounted(() => {
  // 每秒更新一次任务列表
  updateTimer = window.setInterval(updateTasks, 1000)
  updateTasks()
})

onUnmounted(() => {
  if (updateTimer) {
    clearInterval(updateTimer)
  }
})
</script>

<style scoped>
.thunder-download-panel {
  position: fixed;
  left: 80px;
  top: 70px;
  width: 360px;
  max-height: 500px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 99998;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 平板适配 */
@media (max-width: 1024px) {
  .thunder-download-panel {
    left: 60px;
    width: 320px;
  }
}

/* 手机端适配 */
@media (max-width: 768px) {
  .thunder-download-panel {
    left: 10px;
    right: 10px;
    top: 60px;
    width: auto;
    max-width: none;
    max-height: 70vh;
    border-radius: 12px;
  }
}

/* 小屏幕手机 */
@media (max-width: 480px) {
  .thunder-download-panel {
    left: 5px;
    right: 5px;
    top: 55px;
    max-height: 60vh;
    border-radius: 8px;
  }
}

/* 滑入动画 */
.slide-fade-enter-active {
  transition: all 0.3s ease;
}

.slide-fade-leave-active {
  transition: all 0.2s ease;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #EBEEF5;
  background: linear-gradient(to right, #f8f9fa, #ffffff);
}

/* 移动端头部适配 */
@media (max-width: 768px) {
  .panel-header {
    padding: 10px 12px;
  }
  
  .panel-title {
    font-size: 13px;
  }
  
  .task-count {
    font-size: 11px;
    padding: 1px 6px;
  }
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.task-count {
  font-size: 12px;
  color: #909399;
  background: #F4F4F5;
  padding: 2px 8px;
  border-radius: 10px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.close-btn {
  cursor: pointer;
  font-size: 16px;
  color: #909399;
  transition: all 0.2s;
}

.close-btn:hover {
  color: #409EFF;
  transform: rotate(90deg);
}

.task-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.empty-state {
  padding: 30px 20px;
}

.task-item {
  padding: 12px;
  margin-bottom: 6px;
  background: #FAFAFA;
  border-radius: 6px;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

/* 移动端任务项适配 */
@media (max-width: 768px) {
  .task-item {
    padding: 10px;
  }
  
  .task-name {
    font-size: 12px;
  }
  
  .task-info {
    font-size: 10px;
  }
}

.task-item:hover {
  background: #F5F7FA;
  border-left-color: #409EFF;
}

.task-item.task-completed {
  opacity: 0.7;
  border-left-color: #67C23A;
}

.task-item.task-failed {
  border-left-color: #F56C6C;
}

.task-item.task-cancelled {
  opacity: 0.5;
}

.task-main {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 10px;
}

/* 移动端任务主体适配 */
@media (max-width: 768px) {
  .task-main {
    gap: 8px;
    margin-bottom: 8px;
  }
  
  .task-icon {
    width: 28px;
    height: 28px;
  }
}

.task-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  background: #ECF5FF;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.task-content {
  flex: 1;
  min-width: 0;
}

.task-name {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-info {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #909399;
}

.task-status-text {
  font-weight: 500;
}

.task-progress-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-wrapper :deep(.el-progress) {
  flex: 1;
}

.progress-text {
  font-size: 12px;
  color: #606266;
  font-weight: 500;
  min-width: 35px;
  text-align: right;
}

/* 移动端进度文本适配 */
@media (max-width: 768px) {
  .progress-text {
    font-size: 11px;
    min-width: 30px;
  }
}

.task-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
}

/* 移动端按钮适配 */
@media (max-width: 768px) {
  .task-actions :deep(.el-button) {
    padding: 6px 10px;
    font-size: 12px;
  }
}

.success-icon {
  font-size: 18px;
}

/* 滚动条样式 */
.task-list::-webkit-scrollbar {
  width: 4px;
}

.task-list::-webkit-scrollbar-thumb {
  background: #DCDFE6;
  border-radius: 2px;
}

.task-list::-webkit-scrollbar-thumb:hover {
  background: #C0C4CC;
}
</style>

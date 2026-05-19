<template>
  <div class="upload-task-panel">
    <!-- 触发按钮（悬浮在右下角） -->
    <div class="upload-trigger" @click="togglePanel" v-if="!visible">
      <el-badge :value="activeCount" :max="99" :hidden="activeCount === 0">
        <el-button circle size="large" type="primary">
          <el-icon><Upload /></el-icon>
        </el-button>
      </el-badge>
    </div>

    <!-- 上传任务面板 -->
    <transition name="slide-fade">
      <div class="panel" v-show="visible">
        <div class="panel-header">
          <div class="header-left">
            <el-icon><Upload /></el-icon>
            <span class="panel-title">上传任务</span>
            <span class="task-count">{{ activeCount }} 个进行中</span>
          </div>
          <div class="header-right">
            <el-button
              v-if="completedCount > 0"
              size="small"
              text
              @click="clearCompleted"
            >
              清除已完成
            </el-button>
            <el-icon class="close-btn" @click="closePanel"><Close /></el-icon>
          </div>
        </div>

        <div class="task-list" v-if="tasks.length > 0">
          <div
            v-for="task in tasks"
            :key="task.id"
            class="task-item"
            :class="{
              'task-completed': task.status === 'completed',
              'task-failed': task.status === 'failed',
              'task-cancelled': task.status === 'cancelled'
            }"
          >
            <div class="task-main">
              <div class="task-icon">
                <el-icon><Document /></el-icon>
              </div>
              <div class="task-content">
                <div class="task-name" :title="task.fileName">{{ task.fileName }}</div>
                <div class="task-info">
                  <span class="task-size">{{ task.sizeStr }}</span>
                  <span class="task-status-text" :style="{ color: getStatusColor(task.status) }">
                    {{ getStatusText(task.status) }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="task-progress-section" v-if="task.status !== 'cancelled'">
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
                  v-if="task.status === 'uploading' || task.status === 'pending'"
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

        <div class="empty-state" v-else>
          <el-empty description="暂无上传任务" :image-size="80" />
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Upload, Close, Document, CircleCheck } from '@element-plus/icons-vue'
import { useUploadTaskStore } from '@/stores/uploadTask'

// 使用 Pinia Store 管理任务状态（跨页面持久化）
const uploadTaskStore = useUploadTaskStore()

// 从 store 中获取数据
const tasks = computed(() => uploadTaskStore.tasks)
const activeCount = computed(() => uploadTaskStore.activeCount)
const completedCount = computed(() => uploadTaskStore.completedCount)

// 面板可见性（组件内部状态）
const visible = ref(false)
let updateTimer: number | null = null

// 创建任务
const createTask = (file: File) => {
  return uploadTaskStore.createTask(file)
}

// 更新任务进度
const updateTaskProgress = (taskId: string, progress: number, status?: string) => {
  uploadTaskStore.updateTaskProgress(taskId, progress, status)
}

// 完成任务
const completeTask = (taskId: string) => {
  uploadTaskStore.completeTask(taskId)
}

// 失败任务
const failTask = (taskId: string) => {
  uploadTaskStore.failTask(taskId)
}

// 取消任务
const cancelTask = async (taskId: string) => {
  await uploadTaskStore.cancelTask(taskId)
}

// 清除已完成任务
const clearCompleted = () => {
  uploadTaskStore.clearCompleted()
}

// 获取所有任务
const getAllTasks = () => uploadTaskStore.getAllTasks()

// 面板控制
const togglePanel = () => {
  visible.value = !visible.value
}

const closePanel = () => {
  visible.value = false
}

const show = () => {
  visible.value = true
}

const hide = () => {
  visible.value = false
}

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// 获取状态文本
const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    'pending': '等待中',
    'uploading': '上传中',
    'completed': '已完成',
    'failed': '失败',
    'cancelled': '已取消'
  }
  return statusMap[status] || '未知'
}

// 获取状态颜色
const getStatusColor = (status: string): string => {
  switch (status) {
    case 'uploading':
      return '#409EFF'
    case 'completed':
      return '#67C23A'
    case 'failed':
      return '#F56C6C'
    case 'cancelled':
      return '#909399'
    default:
      return '#909399'
  }
}

// 获取进度条状态
const getProgressStatus = (status: string): '' | 'success' | 'exception' | 'warning' => {
  switch (status) {
    case 'completed':
      return 'success'
    case 'failed':
      return 'exception'
    case 'cancelled':
      return 'warning'
    default:
      return ''
  }
}

// 暴露方法
defineExpose({
  createTask,
  updateTaskProgress,
  completeTask,
  failTask,
  cancelTask,
  getAllTasks,
  show,
  hide
})

// 生命周期
onMounted(() => {
  // 不需要定时器，Store 会自动更新
})

onUnmounted(() => {
  if (updateTimer) {
    clearInterval(updateTimer)
  }
})
</script>

<style scoped>
.upload-task-panel {
  position: relative;
}

.upload-trigger {
  position: fixed;
  right: 30px;
  bottom: 30px;
  z-index: 99999;
}

/* 平板适配 */
@media (max-width: 1024px) {
  .upload-trigger {
    right: 20px;
    bottom: 20px;
  }
}

/* 手机端适配 */
@media (max-width: 768px) {
  .upload-trigger {
    right: 15px;
    bottom: 15px;
  }
}

.panel {
  position: fixed;
  right: 30px;
  bottom: 100px;
  width: 380px;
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
  .panel {
    right: 20px;
    bottom: 80px;
    width: 340px;
  }
}

/* 手机端适配 */
@media (max-width: 768px) {
  .panel {
    right: 10px;
    left: 10px;
    bottom: 70px;
    width: auto;
    max-width: none;
    max-height: 70vh;
    border-radius: 12px;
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
  transform: translateY(20px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #EBEEF5;
  background: linear-gradient(to right, #f8f9fa, #ffffff);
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

.task-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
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

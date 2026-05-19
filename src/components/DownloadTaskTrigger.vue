<template>
  <div class="download-task-trigger">
    <!-- 左上角通知红点 -->
    <div 
      v-if="activeCount > 0" 
      class="notification-dot"
      @click="togglePanel"
      title="点击下载任务"
    >
      <el-badge :value="activeCount" :max="99" :offset="[-5, 5]">
        <el-icon :size="20"><Download /></el-icon>
      </el-badge>
    </div>

    <!-- 任务面板 -->
    <DownloadTaskPanel ref="panelRef" @close="handlePanelClose" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Download } from '@element-plus/icons-vue'
import DownloadTaskPanel from './DownloadTaskPanel.vue'
import { downloadQueueManager, DownloadStatus } from '@/api/file'

const panelRef = ref<InstanceType<typeof DownloadTaskPanel>>()
const panelVisible = ref(false)
const tasksList = ref<any[]>([])

// 活跃任务数
const activeCount = computed(() => {
  const count = tasksList.value.filter(t => 
    t.status === DownloadStatus.DOWNLOADING || t.status === DownloadStatus.PENDING
  ).length
  return count
})

// 更新任务列表
const updateTasksList = () => {
  tasksList.value = downloadQueueManager.getAllTasks()
}

// 切换面板
const togglePanel = () => {
  if (panelVisible.value) {
    panelRef.value?.hide()
    panelVisible.value = false
  } else {
    panelRef.value?.show()
    panelVisible.value = true
  }
}

// 处理面板关闭
const handlePanelClose = () => {
  panelVisible.value = false
}

// 监听任务变化，有任务时自动打开面板
let checkTimer: number | null = null
let lastActiveCount = 0

onMounted(() => {
  // 初始化任务列表
  updateTasksList()
  
  // 每500毫秒检查一次是否有新任务
  checkTimer = window.setInterval(() => {
    updateTasksList() // 先更新任务列表
    const currentCount = activeCount.value
    
    // 如果有新任务开始且面板未打开，自动弹出
    if (currentCount > lastActiveCount && !panelVisible.value) {
      panelRef.value?.show()
      panelVisible.value = true
    }
    lastActiveCount = currentCount
  }, 500)
})

onUnmounted(() => {
  if (checkTimer) {
    clearInterval(checkTimer)
  }
})

// 暴露方法给父组件
defineExpose({
  togglePanel,
  show: () => { 
    panelRef.value?.show()
    panelVisible.value = true
  },
  hide: () => { 
    panelRef.value?.hide()
    panelVisible.value = false
  }
})
</script>

<style scoped>
.download-task-trigger {
  position: fixed;
  left: 20px;
  top: 80px;
  z-index: 99999;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .download-task-trigger {
    left: 10px;
    top: 70px;
  }
}

.notification-dot {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(238, 90, 111, 0.4);
  transition: all 0.3s ease;
  animation: bounce 2s infinite;
  /* 移动端触摸优化 */
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

/* 移动端红点适配 */
@media (max-width: 768px) {
  .notification-dot {
    width: 44px;
    height: 44px;
  }
  
  .notification-dot:active {
    transform: scale(0.95);
  }
}

.notification-dot:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(238, 90, 111, 0.6);
}

.notification-dot :deep(.el-icon) {
  color: white;
}

.notification-dot :deep(.el-badge__content) {
  background-color: #fff;
  color: #ff6b6b;
  border: 2px solid #ff6b6b;
  font-weight: bold;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}
</style>

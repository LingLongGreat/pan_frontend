<template>
  <div class="dashboard-page">
    <!-- 欢迎区域 -->
    <div class="welcome-banner">
      <div class="welcome-text">
        <h2>你好，{{ userStore.user?.nickname || userStore.user?.username }} 👋</h2>
        <p>欢迎回到 CloudPan，今天也要高效管理文件哦！</p>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card stat-files">
        <div class="stat-icon">
          <el-icon size="28"><Document /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ userStore.storageInfo?.fileCount ?? 0 }}</div>
          <div class="stat-label">文件总数</div>
        </div>
      </div>
      <div class="stat-card stat-folders">
        <div class="stat-icon">
          <el-icon size="28"><FolderOpened /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ userStore.storageInfo?.folderCount ?? 0 }}</div>
          <div class="stat-label">文件夹</div>
        </div>
      </div>
      <div class="stat-card stat-share">
        <div class="stat-icon">
          <el-icon size="28"><Share /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ userStore.shareCount }}</div>
          <div class="stat-label">分享链接</div>
        </div>
      </div>
      <div class="stat-card stat-storage">
        <div class="stat-icon">
          <el-icon size="28"><Coin /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ userStore.storageInfo?.storageUsedStr || '0 B' }}</div>
          <div class="stat-label">已用空间</div>
        </div>
      </div>
    </div>

    <!-- 最近文件 -->
    <div class="recent-section">
      <div class="section-header">
        <h3>最近文件</h3>
        <el-button text type="primary" @click="$router.push('/files')">
          查看全部 <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
      <div class="recent-list" v-if="recentFiles.length > 0">
        <div class="file-item" v-for="file in recentFiles" :key="file.id">
          <div class="file-icon">
            <el-icon size="24" color="#3b82f6"><Document /></el-icon>
          </div>
          <div class="file-info">
            <div class="file-name">{{ file.fileName }}</div>
            <div class="file-meta">{{ file.fileSizeStr }} · {{ file.updatedAt }}</div>
          </div>
        </div>
      </div>
      <div class="empty-state" v-else>
        <el-icon size="48" color="#c0c4cc"><FolderOpened /></el-icon>
        <p>暂无最近文件</p>
        <el-button type="primary" @click="$router.push('/files')">上传文件</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Document, FolderOpened, Share, Coin, ArrowRight } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getRecentFiles } from '@/api/file'

const userStore = useUserStore()
const recentFiles = ref<any[]>([])

const loadRecentFiles = async () => {
  try {
    const res = await getRecentFiles(5)
    if (res.code === 200) {
      recentFiles.value = res.data.list
    }
  } catch (error) {
    console.error('获取最近文件失败', error)
  }
}

onMounted(async () => {
  // 通过 store 加载，各页面共享
  await userStore.fetchStorageInfo()
  await userStore.fetchShareCount()
  await loadRecentFiles()
})
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.welcome-banner {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border-radius: 16px;
  padding: 32px 36px;
  color: white;
}

.welcome-text h2 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 6px;
}

.welcome-text p {
  font-size: 14px;
  opacity: 0.85;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-files .stat-icon { background: #eff6ff; color: #3b82f6; }
.stat-folders .stat-icon { background: #fef3c7; color: #f59e0b; }
.stat-share .stat-icon { background: #f0fdf4; color: #22c55e; }
.stat-storage .stat-icon { background: #faf5ff; color: #a855f7; }

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  font-size: 13px;
  color: #94a3b8;
  margin-top: 2px;
}

.recent-section {
  background: #fff;
  border-radius: 12px;
  padding: 20px 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
}

.file-item:hover {
  background: #f8fafc;
}

.file-icon {
  width: 40px;
  height: 40px;
  background: #eff6ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-name {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.file-meta {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 2px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 0;
  gap: 12px;
}

.empty-state p {
  color: #94a3b8;
  font-size: 14px;
}

/* 平板适配 */
@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* 手机端适配 */
@media (max-width: 768px) {
  .dashboard-page {
    gap: 16px;
  }
  
  .welcome-banner {
    padding: 24px 20px;
    border-radius: 12px;
  }
  
  .welcome-text h2 {
    font-size: 20px;
  }
  
  .welcome-text p {
    font-size: 13px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .stat-icon {
    width: 44px;
    height: 44px;
  }
  
  .stat-value {
    font-size: 20px;
  }
  
  .stat-label {
    font-size: 12px;
  }
  
  .recent-section {
    padding: 16px;
  }
  
  .section-header h3 {
    font-size: 15px;
  }
  
  .file-item {
    padding: 10px;
  }
  
  .file-icon {
    width: 36px;
    height: 36px;
  }
  
  .file-name {
    font-size: 13px;
  }
  
  .file-meta {
    font-size: 11px;
  }
}

/* 小屏幕手机 */
@media (max-width: 480px) {
  .welcome-banner {
    padding: 20px 16px;
  }
  
  .welcome-text h2 {
    font-size: 18px;
  }
  
  .stats-grid {
    gap: 10px;
  }
  
  .stat-card {
    padding: 14px;
    gap: 12px;
  }
  
  .stat-icon {
    width: 40px;
    height: 40px;
  }
  
  .stat-value {
    font-size: 18px;
  }
}
</style>

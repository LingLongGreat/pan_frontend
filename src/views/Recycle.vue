<template>
  <div class="recycle-page">
    <div class="toolbar">
      <div class="toolbar-left">
        <h3>回收站</h3>
        <el-tag size="small" type="info">文件保留30天</el-tag>
        <el-tag v-if="fileList.length > 0" size="small"> {{ fileList.length }} 个文件</el-tag>
        <el-tag v-if="stats" size="small" type="warning" effect="plain">
          {{ stats.totalSizeStr }}
        </el-tag>
      </div>
      <div class="toolbar-right">
        <el-button type="danger" plain :disabled="fileList.length === 0" @click="handleEmptyRecycle">
          <el-icon class="mr-1"><Delete /></el-icon>
          清空回收站
        </el-button>
        <el-button @click="handleRestoreAll" :disabled="fileList.length === 0">
          <el-icon class="mr-1"><RefreshLeft /></el-icon>
          全部恢复
        </el-button>
      </div>
    </div>

    <div class="file-list-wrapper">
      <div class="file-list-header" v-if="fileList.length > 0">
        <div class="col-name">文件名</div>
        <div class="col-size">大小</div>
        <div class="col-date">删除时间</div>
        <div class="col-expire">剩余天数</div>
        <div class="col-action">操作</div>
      </div>
      <div class="file-list-body">
        <!-- 空状态 -->
        <div class="empty-state" v-if="loading === false && fileList.length === 0">
          <div class="empty-icon">
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
              <path d="M35 40H85L80 95H40L35 40Z" fill="#e2e8f0" />
              <rect x="30" y="32" width="60" height="8" rx="2" fill="#cbd5e1" />
              <path d="M50 32V28C50 25.7909 51.7909 24 54 24H66C68.2091 24 70 25.7909 70 28V32" stroke="#cbd5e1" stroke-width="3" />
            </svg>
          </div>
          <p class="empty-title">回收站为空</p>
          <p class="empty-desc">删除的文件将在此保留30天</p>
        </div>

        <!-- 文件列表 -->
        <div v-else class="file-list-content">
          <div
            v-for="file in fileList"
            :key="file.id"
            class="file-item"
          >
            <div class="file-name">
              <el-icon class="file-icon" :class="getFileIconClass(file)">
                <component :is="getFileIcon(file)" />
              </el-icon>
              <span class="file-name-text">{{ file.fileName }}</span>
              <el-tag v-if="file.deleteType === 2" size="small" type="info" class="ml-2">文件夹</el-tag>
            </div>
            <div class="file-size">{{ file.fileSizeStr || '-' }}</div>
            <div class="file-date">{{ file.deletedAt }}</div>
            <div class="file-expire">
              <el-tag :type="getExpireTagType(file.expireTime)" size="small">
                {{ getExpireDays(file.expireTime) }}
              </el-tag>
            </div>
            <div class="file-actions">
              <el-button link type="primary" @click="handleRestore(file)" title="恢复">
                <el-icon><RefreshLeft /></el-icon>
              </el-button>
              <el-button link type="danger" @click="handlePermanentDelete(file)" title="永久删除">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-wrapper">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载中...</span>
    </div>

    <!-- 恢复位置选择对话框 -->
    <el-dialog v-model="restoreDialogVisible" title="选择恢复位置" width="500px">
      <div class="restore-dialog-content">
        <p class="restore-tip">将 "<strong>{{ currentFile?.fileName }}</strong>" 恢复到：</p>
        <el-tree
          ref="folderTreeRef"
          :data="folderTree"
          :props="{ label: 'folderName', children: 'children' }"
          node-key="id"
          default-expand-all
          highlight-current
          :current-node-key="0"
          @node-click="handleFolderNodeClick"
        >
          <template #default="{ node, data }">
            <span class="folder-node">
              <el-icon><Folder /></el-icon>
              <span>{{ data.folderName }}</span>
            </span>
          </template>
        </el-tree>
      </div>
      <template #footer>
        <el-button @click="restoreDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRestore">确定恢复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, RefreshLeft, Loading, Document, Picture, VideoCamera, Headset, OfficeBuilding, Tickets, Folder } from '@element-plus/icons-vue'
import type { ElTree } from 'element-plus'
import { getRecycleBinList, recoverFile, permanentDelete, clearRecycleBin } from '@/api/recycle'
import { getFolderTree } from '@/api/folder'
import type { RecycleBinItem, RecycleBinStats } from '@/types/file'
import type { FolderTreeItem } from '@/types'
import { useUserStore } from '@/stores/user'

const loading = ref(false)
const fileList = ref<RecycleBinItem[]>([])
const stats = ref<RecycleBinStats | null>(null)
const currentFile = ref<RecycleBinItem | null>(null)
const restoreDialogVisible = ref(false)
const folderTree = ref<FolderTreeItem[]>([])
const folderTreeRef = ref<InstanceType<typeof ElTree>>()
const restoreTargetFolderId = ref(0)
const userStore = useUserStore()

// 获取文件图标组件
const getFileIcon = (file: RecycleBinItem) => {
  // 文件夹
  if (file.deleteType === 2) return Folder
  const fileType = file.fileName?.split('.').pop()?.toLowerCase() || ''
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(fileType)) return Picture
  if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'].includes(fileType)) return VideoCamera
  if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'].includes(fileType)) return Headset
  if (['doc', 'docx', 'pdf', 'txt', 'md'].includes(fileType)) return OfficeBuilding
  if (['xls', 'xlsx'].includes(fileType)) return Tickets
  return Document
}

// 获取文件图标 class
const getFileIconClass = (file: RecycleBinItem) => {
  if (file.deleteType === 2) return 'icon-folder'
  const fileType = file.fileName?.split('.').pop()?.toLowerCase() || ''
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(fileType)) return 'icon-picture'
  if (['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'].includes(fileType)) return 'icon-video'
  if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'].includes(fileType)) return 'icon-audio'
  if (['doc', 'docx', 'pdf', 'txt', 'md'].includes(fileType)) return 'icon-doc'
  if (['xls', 'xlsx'].includes(fileType)) return 'icon-sheet'
  return 'icon-default'
}

// 计算剩余天数
const getExpireDays = (expireTime: string) => {
  if (!expireTime) return '-'
  const expireDate = new Date(expireTime)
  const now = new Date()
  const diffTime = expireDate.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  if (diffDays <= 0) return '已过期'
  if (diffDays === 1) return '1天后过期'
  return `${diffDays}天后过期`
}

// 获取过期标签类型
const getExpireTagType = (expireTime: string) => {
  const expireDate = new Date(expireTime)
  const now = new Date()
  const diffTime = expireDate.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  if (diffDays <= 0) return 'danger'
  if (diffDays <= 3) return 'warning'
  return 'info'
}

// 加载回收站列表
const loadRecycleList = async () => {
  loading.value = true
  try {
    const res = await getRecycleBinList()
    if (res.code === 200) {
      fileList.value = res.data.list || []
      stats.value = res.data.stats || null
    }
  } catch (error) {
    console.error('加载回收站失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载文件夹树
const loadFolderTree = async () => {
  try {
    const res = await getFolderTree()
    if (res.code === 200) {
      // 添加根目录选项
      folderTree.value = [
        {
          id: 0,
          folderName: '根目录',
          parentId: -1,
          children: res.data.tree || []
        }
      ]
    }
  } catch (error) {
    console.error('加载文件夹树失败:', error)
  }
}

// 恢复文件
const handleRestore = async (file: RecycleBinItem) => {
  currentFile.value = file
  restoreTargetFolderId.value = file.parentFolderId || 0
  
  // 显示对话框
  restoreDialogVisible.value = true
  await loadFolderTree()
  
  // 设置当前选中的节点
  setTimeout(() => {
    if (folderTreeRef.value) {
      folderTreeRef.value.setCurrentKey(restoreTargetFolderId.value)
    }
  }, 100)
}

// 确认恢复
const confirmRestore = async () => {
  if (!currentFile.value) return
  
  try {
    const res = await recoverFile(currentFile.value.id, {
      targetFolderId: restoreTargetFolderId.value
    })
    if (res.code === 200) {
      ElMessage.success('恢复成功')
      restoreDialogVisible.value = false
      loadRecycleList()
      // 刷新用户存储空间信息
      await userStore.fetchStorageInfo()
    } else {
      // 业务错误，显示后端返回的错误消息
      ElMessage.error(res.message || '恢复失败')
    }
  } catch (error: any) {
    // 如果有错误消息，显示它
    if (error?.message && error?.message !== '请求失败') {
      ElMessage.error(error.message)
    }
    console.error('恢复失败:', error)
  }
}

// 处理文件夹节点点击
const handleFolderNodeClick = (data: FolderTreeItem) => {
  restoreTargetFolderId.value = data.id
}

// 永久删除
const handlePermanentDelete = async (file: RecycleBinItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要永久删除 "${file.fileName}" 吗？此操作不可恢复！`,
      '危险操作',
      {
        confirmButtonText: '永久删除',
        cancelButtonText: '取消',
        type: 'error',
      }
    )

    const res = await permanentDelete(file.id)
    if (res.code === 200) {
      ElMessage.success('已永久删除')
      loadRecycleList()
      // 刷新用户存储空间信息
      await userStore.fetchStorageInfo()
    } else {
      // 业务错误，显示后端返回的错误消息
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error: any) {
    // 如果有错误消息，显示它
    if (error !== 'cancel' && error?.message && error?.message !== '请求失败') {
      ElMessage.error(error.message)
    }
    console.error('删除失败:', error)
  }
}

// 清空回收站
const handleEmptyRecycle = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空回收站吗？此操作不可恢复！',
      '危险操作',
      {
        confirmButtonText: '清空',
        cancelButtonText: '取消',
        type: 'error',
      }
    )

    const res = await clearRecycleBin()
    if (res.code === 200) {
      const { successCount, failCount } = res.data || {}
      if (failCount > 0) {
        ElMessage.warning(`已删除 ${successCount} 个文件，失败 ${failCount} 个`)
      } else {
        ElMessage.success('回收站已清空')
      }
      loadRecycleList()
      // 刷新用户存储空间信息
      await userStore.fetchStorageInfo()
    } else {
      // 业务错误，显示后端返回的错误消息
      ElMessage.error(res.message || '清空失败')
    }
  } catch (error: any) {
    // 如果有错误消息，显示它
    if (error !== 'cancel' && error?.message && error?.message !== '请求失败') {
      ElMessage.error(error.message)
    }
    console.error('清空失败:', error)
  }
}

// 恢复全部（逐个恢复）
const handleRestoreAll = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要恢复所有 ${fileList.value.length} 个文件吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info',
      }
    )

    let successCount = 0
    let failCount = 0

    for (const file of fileList.value) {
      try {
        // 默认恢复到原位置
        const res = await recoverFile(file.id, {
          targetFolderId: file.parentFolderId || 0
        })
        if (res.code === 200) {
          successCount++
        } else {
          failCount++
        }
      } catch {
        failCount++
      }
    }

    if (failCount > 0) {
      ElMessage.warning(`已恢复 ${successCount} 个文件，失败 ${failCount} 个`)
    } else {
      ElMessage.success(`已成功恢复全部 ${successCount} 个文件`)
    }
    
    loadRecycleList()
    // 刷新用户存储空间信息
    await userStore.fetchStorageInfo()
  } catch (error: any) {
    // 如果有错误消息，显示它
    if (error !== 'cancel' && error?.message && error?.message !== '请求失败') {
      ElMessage.error(error.message)
    }
    console.error('恢复全部失败:', error)
  }
}

onMounted(() => {
  loadRecycleList()
})
</script>

<style scoped>
.recycle-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 12px 20px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  gap: 12px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toolbar h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.file-list-wrapper {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.file-list-header {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  font-size: 13px;
  color: #64748b;
  font-weight: 500;
}

.col-name { flex: 1; display: flex; align-items: center; gap: 8px; }
.col-size { width: 120px; text-align: right; padding-right: 16px; }
.col-date { width: 160px; }
.col-expire { width: 100px; }
.col-action { width: 100px; text-align: center; }

.file-list-body {
  flex: 1;
  overflow-y: auto;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  gap: 8px;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
}

.empty-desc {
  font-size: 13px;
  color: #94a3b8;
}

.file-list-content {
  padding: 8px 0;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  transition: background-color 0.15s;
}

.file-item:hover {
  background-color: #f8fafc;
}

.file-name {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.file-icon {
  font-size: 24px;
  flex-shrink: 0;
  color: #64748b;
}

.icon-folder { color: #f59e0b; }
.icon-picture { color: #3b82f6; }
.icon-video { color: #8b5cf6; }
.icon-audio { color: #ec4899; }
.icon-doc { color: #3b82f6; }
.icon-sheet { color: #22c55e; }
.icon-default { color: #64748b; }

.file-name-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  width: 120px;
  text-align: left;
  padding-right: 16px;
  color: #64748b;
  font-size: 13px;
}

.file-date {
  width: 160px;
  color: #64748b;
  font-size: 13px;
}

.file-expire {
  width: 100px;
  font-size: 13px;
}

.file-actions {
  width: 100px;
  text-align: center;
  display: flex;
  justify-content: center;
  gap: 4px;
}

.loading-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px;
  color: #64748b;
}

.ml-1 {
  margin-left: 4px;
}

.ml-2 {
  margin-left: 8px;
}

/* 恢复对话框样式 */
.restore-dialog-content {
  padding: 10px 0;
}

.restore-tip {
  margin-bottom: 16px;
  color: #64748b;
}

.folder-node {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 平板适配 */
@media (max-width: 1024px) {
  .recycle-page {
    padding: 16px;
  }
}

/* 手机端适配 */
@media (max-width: 768px) {
  .recycle-page {
    padding: 12px;
  }
  
  .toolbar {
    padding: 12px 16px;
    flex-direction: column;
    gap: 12px;
  }
  
  .toolbar-left h3 {
    font-size: 18px;
  }
  
  .file-list-wrapper {
    padding: 12px;
  }
  
  /* 表格改为卡片布局 */
  .file-list-header {
    display: none;
  }
  
  .file-item {
    flex-direction: column;
    padding: 16px;
    gap: 12px;
    position: relative;
  }
  
  .file-name {
    width: 100%;
    font-size: 15px;
  }
  
  .file-size,
  .file-date,
  .file-expire {
    width: 100%;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #f0f0f0;
  }
  
  /* 添加标签 */
  .file-size::before {
    content: '大小: ';
    color: #c0c4cc;
  }
  
  .file-date::before {
    content: '删除时间: ';
    color: #c0c4cc;
  }
  
  .file-expire::before {
    content: '过期: ';
    color: #c0c4cc;
  }
  
  .file-actions {
    width: 100%;
    justify-content: space-around;
    padding-top: 12px;
  }
  
  .file-actions .el-button {
    flex: 1;
  }
  
  .pagination-wrapper {
    padding: 12px;
  }
  
  .pagination-wrapper :deep(.el-pagination) {
    justify-content: center;
  }
}

/* 小屏幕手机 */
@media (max-width: 480px) {
  .recycle-page {
    padding: 10px;
  }
  
  .toolbar {
    padding: 10px 12px;
  }
  
  .file-list-wrapper {
    padding: 10px;
  }
  
  .file-item {
    padding: 14px;
  }
  
  .file-name {
    font-size: 14px;
  }
}

/* 弹窗响应式 - 平板适配 */
@media (max-width: 1024px) {
  :deep(.el-dialog) {
    width: 90% !important;
  }
}

/* 弹窗响应式 - 手机端适配 */
@media (max-width: 768px) {
  :deep(.el-dialog) {
    width: 95% !important;
    margin-top: 5vh !important;
  }
  
  :deep(.el-dialog__header) {
    padding: 16px 20px;
  }
  
  :deep(.el-dialog__title) {
    font-size: 16px;
  }
  
  :deep(.el-dialog__body) {
    padding: 16px 20px;
  }
  
  :deep(.el-dialog__footer) {
    padding: 12px 20px;
    display: flex;
    gap: 8px;
  }
  
  :deep(.el-dialog__footer .el-button) {
    flex: 1;
  }
  
  /* 文件夹树适配 */
  .restore-dialog-content {
    max-height: 50vh;
    overflow-y: auto;
  }
  
  :deep(.el-tree) {
    font-size: 14px;
  }
}

/* 小屏幕手机 - 弹窗底部弹出 */
@media (max-width: 480px) {
  :deep(.el-dialog__wrapper) {
    align-items: flex-end;
  }
  
  :deep(.el-dialog) {
    width: 100% !important;
    margin: 0 !important;
    border-radius: 16px 16px 0 0;
    max-height: 90vh;
  }
  
  .restore-dialog-content {
    max-height: 40vh;
  }
}
</style>

<template>
  <div class="share-page">
    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <h3>我的分享</h3>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" @click="loadShares" :loading="loading">
          <el-icon class="mr-1"><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 分享列表 -->
    <div class="share-list-wrapper" v-loading="loading">
      <!-- 空状态 -->
      <div class="empty-state" v-if="!loading && shareList.length === 0">
        <div class="empty-icon">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="40" fill="#e2e8f0" />
            <path d="M50 55L60 45L70 55M60 45V75" stroke="#94a3b8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="45" cy="65" r="15" fill="#dbeafe" />
            <circle cx="75" cy="65" r="15" fill="#dbeafe" />
          </svg>
        </div>
        <p class="empty-title">暂无分享</p>
        <p class="empty-desc">在文件列表中选择文件或文件夹创建分享链接</p>
      </div>

      <!-- 分享列表 -->
      <div v-else class="share-list">
        <!-- 批量操作栏 -->
        <div class="batch-actions" v-if="selectedIds.length > 0">
          <span class="selected-count">已选择 {{ selectedIds.length }} 项</span>
          <el-button type="danger" size="small" @click="handleBatchDelete">
            <el-icon><Delete /></el-icon>
            批量删除
          </el-button>
          <el-button size="small" @click="selectedIds = []">取消选择</el-button>
        </div>

        <div class="share-list-header">
          <div class="col-select"></div>
          <div class="col-name">分享内容</div>
          <div class="col-type">类型</div>
          <div class="col-password">密码</div>
          <div class="col-info">访问/下载</div>
          <div class="col-expire">过期时间</div>
          <div class="col-action">操作</div>
        </div>

        <div
          v-for="item in shareList"
          :key="item.id"
          class="share-item"
          :class="{ 'share-expired': isExpired(item.expireTime) }"
        >
          <div class="col-select">
            <el-checkbox
              :model-value="selectedIds.includes(item.id)"
              @change="toggleSelect(item.id)"
            />
          </div>
          <div class="col-name">
            <div class="share-name">
              <el-icon class="share-icon">
                <Folder v-if="item.shareType === 2" />
                <Document v-else-if="item.shareType === 1" />
                <Collection v-else />
              </el-icon>
              <span class="name-text">
                {{ item.fileName || '混合分享' }}
                <span v-if="item.itemCount" class="item-count">({{ item.itemCount }}项)</span>
              </span>
            </div>
            <div class="share-code">
              <span class="code-label">链接：</span>
              <span class="code-value">{{ item.shareCode }}</span>
              <el-button link type="primary" size="small" @click="copyLink(item.shareCode)">
                复制
              </el-button>
            </div>
          </div>
          <div class="col-type">
            <el-tag :type="getShareTypeTag(item.shareType)" size="small">
              {{ getShareTypeName(item.shareType) }}
            </el-tag>
          </div>
          <div class="col-password">
            <el-tag v-if="item.hasPassword" type="warning" size="small">
              <el-icon><Lock /></el-icon>
              有密码
            </el-tag>
            <span v-else class="no-password">无</span>
          </div>
          <div class="col-info">
            <span class="info-item">
              <el-icon><View /></el-icon>
              {{ item.viewCount }}
            </span>
            <span class="info-item">
              <el-icon><Download /></el-icon>
              {{ item.downloadCount }}
            </span>
          </div>
          <div class="col-expire">
            <span v-if="item.expireTime">
              {{ formatExpireTime(item.expireTime) }}
            </span>
            <span v-else class="never-expire">永不过期</span>
          </div>
          <!-- 手机端标签信息 -->
          <div class="share-item-meta">
            <span class="meta-tag">
              <el-tag :type="getShareTypeTag(item.shareType)" size="small">
                {{ getShareTypeName(item.shareType) }}
              </el-tag>
            </span>
            <span v-if="item.hasPassword" class="meta-tag">
              <el-icon><Lock /></el-icon>
              有密码
            </span>
            <span class="meta-tag">
              <el-icon><View /></el-icon>
              {{ item.viewCount }}
            </span>
            <span class="meta-tag">
              <el-icon><Download /></el-icon>
              {{ item.downloadCount }}
            </span>
            <span class="meta-tag">
              <span v-if="item.expireTime">{{ formatExpireTime(item.expireTime) }}</span>
              <span v-else style="color: #10b981">永不过期</span>
            </span>
          </div>
          <div class="col-action">
            <el-button link type="primary" size="small" @click="openUpdateDialog(item)">
              编辑
            </el-button>
            <el-button link type="primary" size="small" @click="copyLink(item.shareCode)">
              复制链接
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(item.id)">
              删除
            </el-button>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination-wrapper" v-if="total > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <!-- 更新分享对话框 -->
    <el-dialog v-model="updateDialogVisible" title="编辑分享" width="450px">
      <el-form :model="updateForm" label-width="80px">
        <el-form-item label="分享链接">
          <div class="share-link-display">
            <el-input :value="updateForm.shareCode" readonly />
            <el-button @click="copyLink(updateForm.shareCode!)">复制</el-button>
          </div>
        </el-form-item>
        <el-form-item label="访问密码">
          <el-input
            v-model="updateForm.password"
            placeholder="留空则取消密码"
            show-password
          />
          <div class="form-tip">4-20位字符，留空则取消密码保护</div>
        </el-form-item>
        <el-form-item label="过期时间">
          <el-select v-model="updateForm.expireDays" style="width: 100%">
            <el-option :value="0" label="永不过期" />
            <el-option :value="1" label="1天后" />
            <el-option :value="7" label="7天后" />
            <el-option :value="30" label="30天后" />
            <el-option :value="90" label="90天后" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="updateDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUpdate" :loading="updateLoading">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CopyDocument as CopyIcon, View, Download, Refresh, Folder, Document, Collection, Lock, Delete } from '@element-plus/icons-vue'
import {
  getMyShares,
  updateShare,
  deleteShare,
  batchDeleteShares,
} from '@/api/share'
import type {
  ShareListItem,
  UpdateShareRequest,
} from '@/types/share'

// 状态
const loading = ref(false)
const shareList = ref<ShareListItem[]>([])
const selectedIds = ref<number[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 更新对话框
const updateDialogVisible = ref(false)
const updateLoading = ref(false)
const updateForm = ref<{
  id: number
  shareCode: string
  password: string
  expireDays: number
}>({
  id: 0,
  shareCode: '',
  password: '',
  expireDays: 0,
})

// 加载分享列表
const loadShares = async () => {
  loading.value = true
  try {
    const res = await getMyShares(currentPage.value, pageSize.value)
    if (res.code === 200) {
      shareList.value = res.data.list
      total.value = res.data.total
    }
  } catch (error: any) {
    console.error('加载分享列表失败', error)
    ElMessage.error(error?.message || '加载失败')
  } finally {
    loading.value = false
  }
}

// 复制链接
const copyLink = (shareCode: string) => {
  const link = `${window.location.origin}/share/${shareCode}`
  
  // 优先使用 Clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(link).then(() => {
      ElMessage.success('链接已复制到剪贴板')
    }).catch(() => {
      fallbackCopyTextToClipboard(link)
    })
  } else {
    // 降级方案：使用传统方法
    fallbackCopyTextToClipboard(link)
  }
}

// 降级复制方法
const fallbackCopyTextToClipboard = (text: string) => {
  const textArea = document.createElement('textarea')
  textArea.value = text
  textArea.style.position = 'fixed'
  textArea.style.left = '-999999px'
  textArea.style.top = '-999999px'
  document.body.appendChild(textArea)
  textArea.focus()
  textArea.select()
  
  try {
    const successful = document.execCommand('copy')
    if (successful) {
      ElMessage.success('链接已复制到剪贴板')
    } else {
      ElMessage.error('复制失败，请手动复制')
    }
  } catch (err) {
    ElMessage.error('复制失败，请手动复制')
  }
  
  document.body.removeChild(textArea)
}

// 选择/取消选择
const toggleSelect = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
  } else {
    selectedIds.value.push(id)
  }
}

// 打开更新对话框
const openUpdateDialog = (item: ShareListItem) => {
  updateForm.value = {
    id: item.id,
    shareCode: item.shareCode,
    password: '',
    expireDays: 0,
  }
  updateDialogVisible.value = true
}

// 更新分享
const handleUpdate = async () => {
  updateLoading.value = true
  try {
    const data: UpdateShareRequest = {}
    if (updateForm.value.password) {
      data.password = updateForm.value.password
    }
    if (updateForm.value.expireDays !== undefined) {
      data.expireDays = updateForm.value.expireDays
    }
    const res = await updateShare(updateForm.value.id, data)
    if (res.code === 200) {
      ElMessage.success('分享更新成功')
      updateDialogVisible.value = false
      loadShares()
    }
  } catch (error: any) {
    console.error('更新分享失败', error)
    ElMessage.error(error?.message || '更新失败')
  } finally {
    updateLoading.value = false
  }
}

// 删除分享
const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这个分享吗？删除后链接将失效。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    const res = await deleteShare(id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadShares()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除分享失败', error)
    }
  }
}

// 批量删除
const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) return
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 个分享吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    const res = await batchDeleteShares(selectedIds.value)
    if (res.code === 200) {
      ElMessage.success(`删除成功：${res.data.successCount}个`)
      selectedIds.value = []
      loadShares()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('批量删除分享失败', error)
      ElMessage.error(error?.message || '批量删除失败')
    }
  }
}

// 分页
const handleSizeChange = () => {
  currentPage.value = 1
  loadShares()
}

const handlePageChange = () => {
  loadShares()
}

// 工具函数
const getShareTypeName = (type: number) => {
  const map: Record<number, string> = {
    1: '文件',
    2: '文件夹',
    3: '混合',
  }
  return map[type] || '未知'
}

const getShareTypeTag = (type: number) => {
  const map: Record<number, string> = {
    1: '',
    2: 'success',
    3: 'warning',
  }
  return map[type] || 'info'
}

const isExpired = (expireTime?: string) => {
  if (!expireTime) return false
  return new Date(expireTime) < new Date()
}

const formatExpireTime = (expireTime: string) => {
  const date = new Date(expireTime)
  const now = new Date()
  const diff = date.getTime() - now.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days < 0) {
    return '已过期'
  } else if (days === 0) {
    return '今天过期'
  } else if (days === 1) {
    return '明天过期'
  } else {
    return `${days}天后过期`
  }
}

// 初始化
onMounted(() => {
  loadShares()
})
</script>

<style scoped>
.share-page {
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
}

.toolbar h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.share-list-wrapper {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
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
  margin: 8px 0 0;
}

.empty-desc {
  font-size: 13px;
  color: #94a3b8;
  margin: 0;
}

.share-list {
  flex: 1;
  overflow-y: auto;
}

.share-list-header {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  background: #f8fafc;
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
  border-bottom: 1px solid #e2e8f0;
}

.share-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  border-bottom: 1px solid #f1f5f9;
  transition: background-color 0.15s;
}

.share-item:last-child {
  border-bottom: none;
}

.share-item:hover {
  background: #f8fafc;
}

.share-item-meta {
  display: none;
}

.share-item.share-expired {
  opacity: 0.6;
}

.col-select {
  width: 40px;
}

.col-name {
  flex: 1;
  min-width: 0;
}

.share-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.share-icon {
  font-size: 20px;
  color: #64748b;
}

.name-text {
  font-size: 14px;
  color: #1e293b;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-count {
  color: #94a3b8;
  font-weight: normal;
}

.share-code {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 12px;
}

.code-label {
  color: #94a3b8;
}

.code-value {
  color: #64748b;
  font-family: monospace;
}

.col-type {
  width: 80px;
  text-align: center;
}

.col-password {
  width: 80px;
  text-align: center;
}

.col-password .el-tag {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.no-password {
  color: #c0c4cc;
  font-size: 13px;
}

.col-info {
  width: 120px;
  display: flex;
  gap: 12px;
  justify-content: center;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #64748b;
}

.col-expire {
  width: 100px;
  text-align: center;
  font-size: 13px;
  color: #64748b;
}

.never-expire {
  color: #10b981;
}

.col-action {
  width: 180px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: #f0f9ff;
  border-bottom: 1px solid #e2e8f0;
}

.selected-count {
  color: #3b82f6;
  font-size: 14px;
  font-weight: 500;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}

.share-link-display {
  display: flex;
  gap: 8px;
  width: 100%;
}

.share-link-display .el-input {
  flex: 1;
}

.form-tip {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 4px;
}

.mr-1 {
  margin-right: 4px;
}



/* 平板适配 */
@media (max-width: 1024px) {
  .toolbar {
    padding: 16px;
  }

  .col-info {
    width: 100px;
  }

  .col-expire {
    width: 90px;
    font-size: 12px;
  }

  .col-action {
    width: 150px;
  }
}

/* 手机端适配 - 表格改为卡片布局 */
@media (max-width: 768px) {
  .toolbar {
    padding: 12px 16px;
    flex-direction: column;
    gap: 12px;
  }
  
  .toolbar-left h3 {
    font-size: 18px;
  }

  /* 隐藏表格头部 */
  .share-list-header {
    display: none;
  }

  /* 将每行改为卡片 */
  .share-item {
    flex-direction: column;
    padding: 14px;
    gap: 12px;
    position: relative;
  }

  .col-select {
    position: absolute;
    top: 10px;
    right: 10px;
  }

  .col-name {
    width: calc(100% - 40px);
    gap: 8px;
  }

  .share-name {
    width: 100%;
    padding-right: 40px; /* 为复选框留空间 */
    font-size: 15px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .share-name .share-icon {
    flex-shrink: 0;
  }

  .share-name .name-text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .share-code {
    flex-wrap: nowrap;
    gap: 6px;
    font-size: 12px;
    align-items: center;
    overflow: hidden;
  }

  .code-label {
    display: none;
  }

  .share-code .code-value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .share-code .el-button {
    flex-shrink: 0;
    padding: 2px 6px;
  }

  /* 标签信息区域 - 横向排列 */
  .share-item-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .share-item-meta .meta-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    background: #f1f5f9;
    border-radius: 4px;
    font-size: 12px;
    color: #64748b;
  }

  .col-type,
  .col-password,
  .col-info,
  .col-expire {
    display: none !important;
  }

  .col-action {
    width: 100%;
    justify-content: flex-end;
    padding-top: 8px;
    border-top: 1px solid #f0f0f0;
    gap: 8px;
  }

  .col-action .el-button {
    padding: 4px 10px;
    font-size: 13px;
  }
  
  .batch-actions {
    padding: 12px;
    flex-wrap: wrap;
  }

  .selected-count {
    width: 100%;
    margin-bottom: 4px;
  }

  .batch-actions .el-button {
    flex: 1;
    min-width: 70px;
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
  .toolbar {
    padding: 10px 12px;
  }
  
  .share-item {
    padding: 12px;
    gap: 10px;
  }
  
  .share-name {
    font-size: 14px;
  }

  .share-item-meta {
    gap: 6px;
  }

  .share-item-meta .meta-tag {
    padding: 3px 8px;
    font-size: 11px;
  }

  .col-action .el-button {
    padding: 3px 8px;
    font-size: 12px;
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
  
  :deep(.el-form-item__label) {
    font-size: 13px;
  }
  
  :deep(.el-form-item) {
    margin-bottom: 16px;
  }
  
  /* 单选按钮组适配 */
  :deep(.el-radio-group) {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  :deep(.el-radio) {
    margin-right: 0;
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
}
</style>
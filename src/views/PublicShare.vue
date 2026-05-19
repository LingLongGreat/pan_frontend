<template>
  <div class="public-share-page">
    <!-- 顶部导航栏 -->
    <header class="share-nav">
      <div class="nav-container">
        <div class="nav-logo">
          <el-icon class="logo-icon"><Folder /></el-icon>
          <span>云盘分享</span>
        </div>
        <div class="nav-actions">
          <el-button text @click="goHome">
            <el-icon><HomeFilled /></el-icon>
            我的云盘
          </el-button>
        </div>
      </div>
    </header>

    <!-- 加载中 -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>正在加载分享内容...</p>
    </div>

    <!-- 分享不存在 -->
    <div v-else-if="!shareExists" class="error-state">
      <div class="error-content">
        <div class="error-icon-wrapper">
          <el-icon class="error-icon"><WarningFilled /></el-icon>
        </div>
        <h2>分享不存在或已失效</h2>
        <p>该分享链接可能已过期、被删除或已取消分享</p>
        <el-button type="primary" size="large" @click="goHome">返回首页</el-button>
      </div>
    </div>

    <!-- 密码验证 -->
    <div v-else-if="needPassword" class="password-state">
      <div class="password-card">
        <div class="password-header">
          <div class="lock-icon">
            <el-icon><Lock /></el-icon>
          </div>
          <h2>输入访问密码</h2>
          <p>此分享受密码保护</p>
        </div>
        <el-form @submit.prevent="handleAccess" class="password-form">
          <el-input
            v-model="passwordForm.password"
            type="password"
            placeholder="请输入访问密码"
            show-password
            size="large"
            :prefix-icon="Key"
          />
          <el-button type="primary" native-type="submit" size="large" :loading="accessing" class="submit-btn">
            <el-icon v-if="!accessing"><ArrowRight /></el-icon>
            验证并访问
          </el-button>
        </el-form>
        <div class="password-footer">
          <el-button text @click="goHome">返回首页</el-button>
        </div>
      </div>
    </div>

    <!-- 分享内容 -->
    <main v-else class="share-main">
      <div class="share-container">
        <!-- 分享信息卡片 -->
        <div class="share-card">
          <div class="share-card-header">
            <div class="share-type-badge">
              <el-icon><Folder v-if="shareDetail.shareType === 2" /><Document v-else-if="shareDetail.shareType === 1" /><Collection v-else /></el-icon>
              <span>{{ getShareTypeName(shareDetail.shareType) }}</span>
            </div>
            <div class="share-badges">
              <span v-if="shareDetail.hasPassword" class="badge badge-password">
                <el-icon><Lock /></el-icon> 密码保护
              </span>
              <span v-if="shareDetail.expireTime" class="badge badge-expire">
                <el-icon><Clock /></el-icon> {{ formatExpireTime(shareDetail.expireTime) }}
              </span>
            </div>
          </div>

          <h1 class="share-title">{{ currentFolderName || shareDetail.fileName || '文件分享' }}</h1>

          <div class="share-stats">
            <div class="stat-item">
              <el-icon><View /></el-icon>
              <span>{{ shareDetail.viewCount || 0 }} 次浏览</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <el-icon><Files /></el-icon>
              <span>{{ totalFiles }} 个文件</span>
            </div>
          </div>

          <div class="share-actions">
            <el-button size="large" @click="copyShareLink">
              <template #icon>
                <el-icon><Link /></el-icon>
              </template>
              复制链接
            </el-button>
            <el-button type="primary" size="large" @click="handleSaveToCloud" :loading="saving">
              <template #icon>
                <el-icon><Download /></el-icon>
              </template>
              保存到我的云盘
            </el-button>
          </div>
        </div>

        <!-- 面包屑导航 -->
        <div v-if="breadcrumb.length > 1" class="breadcrumb-nav">
          <div class="breadcrumb">
            <span class="breadcrumb-item" @click="navigateToFolder(null, 0)">
              <el-icon><HomeFilled /></el-icon>
              全部文件
            </span>
            <template v-for="(item, index) in breadcrumb.slice(1)" :key="item.id">
              <el-icon class="breadcrumb-separator"><DArrowRight /></el-icon>
              <span 
                class="breadcrumb-item" 
                :class="{ 'is-current': index === breadcrumb.length - 2 }"
                @click="navigateToFolder(item.id, index + 1)"
              >
                {{ item.name }}
              </span>
            </template>
          </div>
        </div>

        <!-- 文件列表 -->
        <div class="file-card">
          <div class="file-list-header">
            <span class="col-name">文件名</span>
            <span class="col-size">大小</span>
            <span class="col-action">操作</span>
          </div>

          <div v-if="fileList.length === 0" class="empty-files">
            <el-icon class="empty-icon"><FolderOpened /></el-icon>
            <p>文件夹为空</p>
          </div>

          <div v-else class="file-list">
            <div 
              v-for="item in fileList" 
              :key="item.id" 
              class="file-item"
              :class="{ 'is-folder': item.itemType === 'folder' }"
              @click="handleItemClick(item)"
            >
              <div class="col-name">
                <el-icon class="file-icon" :style="{ color: getFileColor(item.fileType) }">
                  <Folder v-if="item.itemType === 'folder'" />
                  <Picture v-else-if="isImageType(item.fileType)" />
                  <VideoCamera v-else-if="isVideoType(item.fileType)" />
                  <Document v-else-if="isDocType(item.fileType)" />
                  <Files v-else />
                </el-icon>
                <div class="file-info">
                  <span class="file-name">{{ item.fileName }}</span>
                  <span class="file-ext" v-if="item.fileExt">{{ item.fileExt }}</span>
                </div>
              </div>
              <div class="col-size">
                {{ item.itemType === 'folder' ? item.fileSizeStr || `${item.fileCount}项` : formatFileSize(item.fileSize) }}
              </div>
              <div class="col-action" @click.stop>
                <el-button 
                  v-if="item.itemType === 'folder'" 
                  type="primary" 
                  plain
                  @click="handleEnterFolder(item)"
                >
                  <el-icon><FolderOpened /></el-icon>
                  进入
                </el-button>
                <el-button 
                  v-else 
                  type="primary"
                  @click="handleDownload(item)"
                >
                  <el-icon><Download /></el-icon>
                  下载
                </el-button>
              </div>
            </div>
          </div>

          <!-- 分页 -->
          <div v-if="totalFiles > pageSize" class="pagination-wrapper">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :total="totalFiles"
              :page-sizes="[10, 20, 50]"
              layout="total, prev, pager, next"
              @current-change="loadFiles"
            />
          </div>
        </div>
      </div>
    </main>

    <!-- 保存到云盘对话框 -->
    <el-dialog v-model="saveDialogVisible" title="保存到我的云盘" width="90%" :class="{'mobile-dialog': isMobile}">
      <div class="save-dialog-content">
        <p class="save-tip">请选择要保存到的目标文件夹：</p>
        <div class="folder-tree">
          <el-tree
            :data="folderTreeData"
            :props="{ label: 'name', children: 'children' }"
            node-key="id"
            :current-node-key="saveTargetFolderId"
            @node-click="handleSaveFolderSelect"
            default-expand-all
            highlight-current
          >
            <template #default="{ node, data }">
              <span class="folder-node">
                <el-icon v-if="data.id === 0"><FolderOpened /></el-icon>
                <el-icon v-else><Folder /></el-icon>
                <span>{{ node.label }}</span>
              </span>
            </template>
          </el-tree>
        </div>
      </div>
      <template #footer>
        <el-button @click="saveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSaveToCloud" :loading="saving">确定保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  Loading, Folder, Document, Collection, Lock, Link, User, Clock, View, 
  Download, CopyDocument, Picture, VideoCamera, Files, FolderAdd, 
  FolderOpened, HomeFilled, WarningFilled, ArrowRight, DArrowRight, Key
} from '@element-plus/icons-vue'
import { accessShare, getShareFiles, saveShareFiles, downloadShareFile } from '@/api/share'
import { getFolderTree } from '@/api/folder'
import type { ShareDetailResponse, ShareAccessResponse, AccessShareRequest, ShareFilesResponse } from '@/types/share'

const route = useRoute()
const router = useRouter()

// 判断是否为移动端
const isMobile = ref(window.innerWidth <= 768)

// 监听窗口大小变化
const handleResize = () => {
  isMobile.value = window.innerWidth <= 768
}

// 状态
const loading = ref(true)
const shareExists = ref(true)
const needPassword = ref(false)
const accessing = ref(false)
const saving = ref(false)

// 保存对话框状态
const saveDialogVisible = ref(false)
const folderTreeData = ref<any[]>([])
const saveTargetFolderId = ref(0)

// 数据
const shareCode = computed(() => route.params.shareCode as string)
const shareDetail = ref<ShareDetailResponse | ShareAccessResponse>({} as ShareAccessResponse)
const fileList = ref<(ShareFilesResponse['fileList'][0] & { itemType: 'file' })[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const totalFiles = ref(0)

// 当前目录状态
const currentFolderId = ref<number | null>(null)
const breadcrumb = ref<{ id: number | null; name: string }[]>([{ id: null, name: '根目录' }])
const currentFolderName = ref('')

// 密码表单
const passwordForm = ref<{ password: string }>({ password: '' })

// 获取分享类型名称
const getShareTypeName = (type: number) => {
  switch (type) {
    case 1: return '单文件分享'
    case 2: return '文件夹分享'
    default: return '混合分享'
  }
}

// 判断文件类型
const isImageType = (type?: string) => ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].some(ext => type?.toLowerCase().endsWith(ext))
const isVideoType = (type?: string) => ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'rmvb'].some(ext => type?.toLowerCase().endsWith(ext))
const isDocType = (type?: string) => ['doc', 'docx', 'pdf', 'txt', 'xls', 'xlsx', 'ppt', 'pptx'].some(ext => type?.toLowerCase().endsWith(ext))

// 获取存储的分享密码
const getStoredPassword = () => {
  return sessionStorage.getItem(`share_password_${shareCode.value}`) || ''
}

// 存储分享密码
const storePassword = (password: string) => {
  sessionStorage.setItem(`share_password_${shareCode.value}`, password)
}

// 访问分享
const loadShareDetail = async () => {
  loading.value = true
  try {
    // 尝试使用存储的密码访问
    const storedPassword = getStoredPassword()
    const res = await accessShare({ shareCode: shareCode.value, password: storedPassword })
    if (res.code === 200) {
      shareDetail.value = res.data
      needPassword.value = false
      currentFolderId.value = null
      breadcrumb.value = [{ id: null, name: '根目录' }]
      currentFolderName.value = ''
      loadFiles()
    } else if (res.code === 50007) {
      // 密码错误或需要密码，清除存储的密码
      sessionStorage.removeItem(`share_password_${shareCode.value}`)
      needPassword.value = true
    } else {
      shareExists.value = false
    }
  } catch (error: any) {
    console.log('catch error:', error)
    // 如果是401错误，可能需要重新登录
    if (error?.message?.includes('登录已过期')) {
      ElMessage.error('登录已过期，请重新登录')
    } else {
      shareExists.value = false
    }
  } finally {
    loading.value = false
  }
}

// 验证密码
const handleAccess = async () => {
  if (!passwordForm.value.password) {
    ElMessage.warning('请输入密码')
    return
  }
  accessing.value = true
  try {
    const data: AccessShareRequest = {
      shareCode: shareCode.value,
      password: passwordForm.value.password,
    }
    const res = await accessShare(data)
    if (res.code === 200) {
      // 验证成功，存储密码
      storePassword(passwordForm.value.password)
      shareDetail.value = res.data
      needPassword.value = false
      currentFolderId.value = null
      breadcrumb.value = [{ id: null, name: '根目录' }]
      currentFolderName.value = ''
      loadFiles()
    } else if (res.code === 50007) {
      ElMessage.error('密码错误')
    } else {
      ElMessage.error(res.message || '访问失败')
    }
  } catch (error: any) {
    if (Number(error.code) === 50007) {
      ElMessage.error('密码错误')
    } else {
      ElMessage.error(error?.message || '访问失败')
    }
  } finally {
    accessing.value = false
  }
}

// 加载文件列表
const loadFiles = async () => {
  try {
    const res = await getShareFiles(
      shareCode.value,
      getStoredPassword() || undefined,
      currentPage.value,
      pageSize.value,
      currentFolderId.value || undefined
    )
    if (res.code === 200) {
      const files = res.data.fileList.map(f => ({ ...f, itemType: 'file' as const }))
      const folders = res.data.folderList.map(f => ({
        id: f.id,
        fileName: f.folderName,
        fileSize: 0,
        fileSizeStr: `${f.fileCount}项`,
        fileType: 'folder',
        fileExt: '',
        itemType: 'folder' as const,
      }))
      fileList.value = [...folders, ...files]
      totalFiles.value = res.data.total
    }
  } catch (error) {
    console.error('加载文件列表失败', error)
  }
}

// 点击文件/文件夹
const handleItemClick = (item: typeof fileList.value[0]) => {
  if (item.itemType === 'folder') {
    handleEnterFolder(item)
  }
}

// 进入文件夹
const handleEnterFolder = (item: typeof fileList.value[0]) => {
  if (item.itemType !== 'folder') return
  currentFolderId.value = item.id
  currentFolderName.value = item.fileName
  currentPage.value = 1
  breadcrumb.value.push({ id: item.id, name: item.fileName })
  loadFiles()
}

// 面包屑导航
const navigateToFolder = (folderId: number | null, index: number) => {
  breadcrumb.value = breadcrumb.value.slice(0, index + 1)
  currentFolderId.value = folderId
  currentFolderName.value = folderId ? breadcrumb.value[index].name : ''
  currentPage.value = 1
  loadFiles()
}

// 下载文件
const handleDownload = (item: typeof fileList.value[0]) => {
  if (item.itemType === 'folder') {
    downloadShareFile(
      shareCode.value,
      item.id,
      item.folderName + '.zip',
      getStoredPassword() || undefined
    )
  } else {
    downloadShareFile(
      shareCode.value,
      item.id,
      item.fileName,
      getStoredPassword() || undefined
    )
  }
}

// 打开保存对话框
const handleSaveToCloud = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('没有可保存的文件')
    return
  }
  saveTargetFolderId.value = 0
  await loadFolderTree()
  saveDialogVisible.value = true
}

// 加载文件夹树
const loadFolderTree = async () => {
  try {
    const res = await getFolderTree()
    if (res.code === 200 && res.data?.tree) {
      const treeData = convertFolderTree(res.data.tree)
      folderTreeData.value = [
        { id: 0, name: '全部文件', children: treeData }
      ]
    } else {
      folderTreeData.value = [{ id: 0, name: '全部文件', children: [] }]
    }
  } catch (error) {
    console.error('加载文件夹树失败:', error)
    folderTreeData.value = [{ id: 0, name: '全部文件', children: [] }]
  }
}

// 转换文件夹树数据格式
const convertFolderTree = (nodes: any[]): any[] => {
  return nodes.map(node => ({
    id: node.id,
    name: node.folderName,
    children: node.children ? convertFolderTree(node.children) : []
  }))
}

// 选择保存目标文件夹
const handleSaveFolderSelect = (data: any) => {
  saveTargetFolderId.value = data.id
}

// 确认保存到云盘
const confirmSaveToCloud = async () => {
  saving.value = true
  try {
    const res = await saveShareFiles({
      shareCode: shareCode.value,
      password: getStoredPassword() || undefined,
      targetFolderId: saveTargetFolderId.value,
      saveAll: true,
    })
    if (res.code === 200) {
      const { successCount, skipCount, failCount } = res.data
      let msg = `保存成功：${successCount}个`
      if (skipCount > 0) {
        msg += `，跳过（已存在）：${skipCount}个`
      }
      if (failCount > 0) {
        msg += `，失败：${failCount}个`
      }
      ElMessage.success(msg)
      saveDialogVisible.value = false
    } else {
      ElMessage.error(res.message || '保存失败')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

// 复制链接
const copyShareLink = () => {
  const link = `${window.location.origin}/share/${shareCode.value}`
  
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

// 返回首页
const goHome = () => {
  router.push('/')
}

// 工具函数
const formatExpireTime = (expireTime: string) => {
  const date = new Date(expireTime)
  const now = new Date()
  const diff = date.getTime() - now.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days < 0) return '已过期'
  if (days === 0) return '今天过期'
  if (days === 1) return '明天过期'
  return `${days}天后过期`
}

const formatFileSize = (size: number) => {
  if (!size) return '-'
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB'
  if (size < 1024 * 1024 * 1024) return (size / (1024 * 1024)).toFixed(1) + ' MB'
  return (size / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
}

const getFileColor = (fileType?: string) => {
  if (fileType === 'folder') return '#e6a23c'
  if (isImageType(fileType)) return '#67c23a'
  if (isVideoType(fileType)) return '#909399'
  if (isDocType(fileType)) return '#409eff'
  return '#909399'
}

onMounted(() => {
  loadShareDetail()
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

// 组件卸载时移除监听器
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* 基础变量 */
.public-share-page {
  --primary-color: #409eff;
  --success-color: #67c23a;
  --warning-color: #e6a23c;
  --danger-color: #f56c6c;
  --text-primary: #303133;
  --text-regular: #606266;
  --text-secondary: #909399;
  --border-color: #ebeef5;
  --bg-color: #f5f7fa;
  
  min-height: 100vh;
  background: var(--bg-color);
}

/* 顶部导航栏 */
.share-nav {
  background: white;
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color);
}

.logo-icon {
  font-size: 28px;
}

.nav-actions {
  display: flex;
  gap: 12px;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 16px;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  color: var(--text-secondary);
  font-size: 14px;
}

/* 错误状态 */
.error-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.error-content {
  text-align: center;
  padding: 48px;
}

.error-icon-wrapper {
  width: 100px;
  height: 100px;
  background: #fef0f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
}

.error-icon {
  font-size: 48px;
  color: var(--danger-color);
}

.error-content h2 {
  font-size: 24px;
  color: var(--text-primary);
  margin: 0 0 12px;
}

.error-content p {
  color: var(--text-secondary);
  margin: 0 0 24px;
}

/* 密码验证 */
.password-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 60px);
  padding: 24px;
}

.password-card {
  background: white;
  border-radius: 16px;
  padding: 48px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
}

.password-header {
  text-align: center;
  margin-bottom: 32px;
}

.lock-icon {
  width: 72px;
  height: 72px;
  background: linear-gradient(135deg, var(--primary-color), #66b1ff);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

.lock-icon .el-icon {
  font-size: 32px;
  color: white;
}

.password-header h2 {
  font-size: 20px;
  color: var(--text-primary);
  margin: 0 0 8px;
}

.password-header p {
  color: var(--text-secondary);
  margin: 0;
  font-size: 14px;
}

.password-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.submit-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
}

.password-footer {
  text-align: center;
  margin-top: 20px;
}

/* 主内容区 */
.share-main {
  padding: 24px;
}

.share-container {
  max-width: 1000px;
  margin: 0 auto;
}

/* 分享信息卡片 */
.share-card {
  background: white;
  border-radius: 12px;
  padding: 32px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.share-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.share-type-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #ecf5ff;
  color: var(--primary-color);
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.share-badges {
  display: flex;
  gap: 8px;
}

.badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.badge-password {
  background: #fdf6ec;
  color: var(--warning-color);
}

.badge-expire {
  background: #f4f4f5;
  color: var(--text-secondary);
}

.share-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 16px;
  line-height: 1.4;
}

.share-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-color);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  font-size: 14px;
}

.stat-item .el-icon {
  font-size: 16px;
}

.stat-divider {
  width: 1px;
  height: 16px;
  background: var(--border-color);
}

.share-actions {
  display: flex;
  gap: 12px;
}

.share-actions .el-button {
  flex: 1;
  height: 44px;
  font-size: 15px;
}

/* 面包屑导航 */
.breadcrumb-nav {
  background: white;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
}

.breadcrumb-item {
  color: var(--text-secondary);
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.breadcrumb-item:hover {
  color: var(--primary-color);
  background: #ecf5ff;
}

.breadcrumb-item.is-current {
  color: var(--text-primary);
  font-weight: 500;
  cursor: default;
}

.breadcrumb-item.is-current:hover {
  background: none;
}

.breadcrumb-separator {
  color: var(--text-secondary);
  font-size: 12px;
}

/* 文件列表卡片 */
.file-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.file-list-header {
  display: flex;
  padding: 14px 20px;
  background: #fafafa;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.file-item {
  display: flex;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border-color);
  transition: background-color 0.15s;
}

.file-item:last-child {
  border-bottom: none;
}

.file-item:hover {
  background: #fafafa;
}

.file-item.is-folder {
  cursor: pointer;
}

.file-item.is-folder:hover {
  background: #ecf5ff;
}

.col-name {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.file-icon {
  font-size: 28px;
  flex-shrink: 0;
}

.file-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.file-name {
  font-size: 14px;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-ext {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.col-size {
  width: 100px;
  display: flex;
  align-items: center;
  font-size: 13px;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.col-action {
  width: 120px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-shrink: 0;
}

/* 空状态 */
.empty-files {
  padding: 60px 20px;
  text-align: center;
  color: var(--text-secondary);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  color: #dcdfe6;
}

.empty-files p {
  font-size: 14px;
  margin: 0;
}

/* 分页 */
.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 16px;
  border-top: 1px solid var(--border-color);
}

/* 保存到云盘对话框 */
.save-dialog-content {
  max-height: 400px;
  overflow-y: auto;
}

.save-tip {
  margin: 0 0 16px;
  color: var(--text-regular);
  font-size: 14px;
}

.folder-tree {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 12px;
  max-height: 320px;
  overflow-y: auto;
}

.folder-node {
  display: flex;
  align-items: center;
  gap: 6px;
}

.folder-node .el-icon {
  color: var(--warning-color);
}

/* 移动端对话框样式 */
.mobile-dialog :deep(.el-dialog) {
  margin-top: 5vh !important;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.mobile-dialog :deep(.el-dialog__body) {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.mobile-dialog :deep(.el-dialog__header) {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
}

.mobile-dialog :deep(.el-dialog__footer) {
  padding: 12px 20px;
  border-top: 1px solid var(--border-color);
}

.mobile-dialog .save-dialog-content {
  max-height: none;
}

.mobile-dialog .folder-tree {
  max-height: 50vh;
}

/* 响应式 */
@media (max-width: 768px) {
  .share-card {
    padding: 24px 20px;
  }

  .share-title {
    font-size: 20px;
  }

  .share-actions {
    flex-direction: column;
  }

  .col-size {
    display: none;
  }

  .col-action {
    width: auto;
  }

  .share-card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>

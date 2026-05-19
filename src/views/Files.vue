<template>
  <div class="files-page">
    <!-- 工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item
            v-for="(crumb, index) in breadcrumbs"
            :key="index"
            :to="index < breadcrumbs.length - 1 ? { path: '/files', query: { folderId: crumb.id } } : undefined"
          >
            {{ crumb.name }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <div class="toolbar-right">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索文件"
          :prefix-icon="Search"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
          @clear="handleSearchClear"
        />
        <el-button type="primary" @click="handleUpload">
          <el-icon class="mr-1"><Upload /></el-icon>
          上传
        </el-button>
        <el-button @click="handleNewFolder">
          <el-icon class="mr-1"><FolderAdd /></el-icon>
          新建文件夹
        </el-button>
        <el-button type="primary" @click="openShareDialog">
          <el-icon class="mr-1"><Share /></el-icon>
          分享
        </el-button>
      </div>
    </div>

    <!-- 文件列表 -->
    <div class="file-list-wrapper">
      <!-- 批量操作栏 -->
      <div class="batch-actions" v-if="selectedItems.length > 0">
        <span class="selected-count">已选择 {{ selectedItems.length }} 项</span>
        <el-button type="primary" size="small" @click="handleBatchShare">
          <el-icon><Share /></el-icon>
          分享
        </el-button>
        <el-button type="primary" size="small" @click="handleBatchDownload">
          <el-icon><Download /></el-icon>
          批量下载
        </el-button>
        <el-button type="primary" size="small" @click="handleBatchMove">
          <el-icon><FolderOpened /></el-icon>
          移动到
        </el-button>
        <el-button type="primary" size="small" @click="handleBatchCopy">
          <el-icon><DocumentCopy /></el-icon>
          复制到
        </el-button>
        <el-button type="danger" size="small" @click="handleBatchDelete">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
        <el-button size="small" @click="handleClearSelection">取消选择</el-button>
      </div>

      <div class="file-list-header" v-if="fileList.length > 0 || folderList.length > 0">
        <div class="col-checkbox">
          <el-checkbox
            :model-value="isAllSelected"
            :indeterminate="isIndeterminate"
            @change="handleSelectAll"
          />
        </div>
        <div class="col-name">文件名</div>
        <div class="col-size">大小</div>
        <div class="col-date">修改时间</div>
        <div class="col-action">操作</div>
      </div>
      <div class="file-list-body">
        <!-- 空状态 -->
        <div class="empty-state" v-if="loading === false && fileList.length === 0 && folderList.length === 0 && !searchKeyword">
          <div class="empty-icon">
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
              <rect x="20" y="30" width="80" height="65" rx="8" fill="#e2e8f0" />
              <rect x="30" y="20" width="50" height="12" rx="4" fill="#cbd5e1" />
              <path d="M45 60L55 70L75 50" stroke="#94a3b8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
          <p class="empty-title">暂无文件</p>
          <p class="empty-desc">点击上传按钮或拖拽文件到此处</p>
          <el-button type="primary" @click="handleUpload">
            <el-icon><Upload /></el-icon>
            上传文件
          </el-button>
        </div>

        <!-- 搜索无结果 -->
        <div class="empty-state" v-else-if="loading === false && fileList.length === 0 && folderList.length === 0 && searchKeyword">
          <div class="empty-icon">
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
              <circle cx="50" cy="50" r="30" stroke="#e2e8f0" stroke-width="4" />
              <path d="M72 72L95 95" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round" />
            </svg>
          </div>
          <p class="empty-title">未找到相关文件</p>
          <p class="empty-desc">请尝试其他关键词</p>
        </div>

        <!-- 文件夹和文件列表 -->
        <div v-else class="file-list-content">
          <!-- 文件夹列表 -->
          <div
            v-for="folder in folderList"
            :key="'folder-' + folder.id"
            class="file-item folder-item"
            :class="{ 'file-starred': folder.isStarred === 1, 'file-selected': isItemSelected(folder.id, 'folder') }"
            @dblclick="handleOpenFolder(folder)"
          >
            <div class="col-checkbox">
              <el-checkbox
                :model-value="isItemSelected(folder.id, 'folder')"
                @click.stop
                @change="() => toggleItemSelection(folder.id, 'folder')"
              />
            </div>
            <div class="file-name" @click="handleOpenFolder(folder)">
              <el-icon class="file-icon folder-icon">
                <Folder />
              </el-icon>
              <span class="file-name-text">{{ folder.folderName }}</span>
              <el-icon v-if="folder.isStarred === 1" class="star-icon"><StarFilled /></el-icon>
            </div>
            <div class="file-meta">
              <div class="file-size"></div>
              <div class="file-date">{{ formatDateTime(folder.updatedAt) }}</div>
            </div>
            <div class="file-actions">
              <el-dropdown trigger="click" @command="(cmd: string) => handleFolderCommand(cmd, folder)">
                <el-button link type="primary" @click.stop>
                  <el-icon><MoreFilled /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="folder-download">
                      <el-icon><Download /></el-icon>下载
                    </el-dropdown-item>
                    <el-dropdown-item command="folder-share">
                      <el-icon><Share /></el-icon>分享
                    </el-dropdown-item>
                    <el-dropdown-item command="folder-star">
                      <el-icon><Star /></el-icon>{{ folder.isStarred === 1 ? '取消收藏' : '收藏' }}
                    </el-dropdown-item>
                    <el-dropdown-item command="folder-rename">
                      <el-icon><Edit /></el-icon>重命名
                    </el-dropdown-item>
                    <el-dropdown-item command="folder-move">
                      <el-icon><FolderOpened /></el-icon>移动到
                    </el-dropdown-item>
                    <el-dropdown-item command="folder-delete" divided>
                      <el-icon><Delete /></el-icon>删除
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>

          <!-- 文件列表 -->
          <div
            v-for="file in fileList"
            :key="file.id"
            class="file-item"
            :class="{ 'file-starred': file.isStarred === 1, 'file-selected': isItemSelected(file.id, 'file') }"
            @dblclick="handleOpenFile(file)"
          >
            <div class="col-checkbox">
              <el-checkbox
                :model-value="isItemSelected(file.id, 'file')"
                @click.stop
                @change="() => toggleItemSelection(file.id, 'file')"
              />
            </div>
            <div class="file-name" @click="handleOpenFile(file)">
              <el-icon class="file-icon" :class="getFileIconClass(file.fileType)">
                <component :is="getFileIcon(file.fileType)" />
              </el-icon>
              <span class="file-name-text">{{ file.fileName }}</span>
              <el-icon v-if="file.isStarred === 1" class="star-icon"><StarFilled /></el-icon>
            </div>
            <div class="file-meta">
              <div class="file-size">{{ file.fileSizeStr }}</div>
              <div class="file-date">{{ formatDateTime(file.updatedAt) }}</div>
            </div>
            <div class="file-actions">
              <el-dropdown trigger="click" @command="(cmd: string) => handleCommand(cmd, file)">
                <el-button link type="primary" @click.stop>
                  <el-icon><MoreFilled /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="download">
                      <el-icon><Download /></el-icon>下载
                    </el-dropdown-item>
                    <el-dropdown-item command="share">
                      <el-icon><Share /></el-icon>分享
                    </el-dropdown-item>
                    <el-dropdown-item command="star">
                      <el-icon><Star /></el-icon>{{ file.isStarred === 1 ? '取消收藏' : '收藏' }}
                    </el-dropdown-item>
                    <el-dropdown-item command="rename">
                      <el-icon><Edit /></el-icon>重命名
                    </el-dropdown-item>
                    <el-dropdown-item command="move">
                      <el-icon><FolderOpened /></el-icon>移动到
                    </el-dropdown-item>
                    <el-dropdown-item command="copy">
                      <el-icon><DocumentCopy /></el-icon>复制到
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" divided>
                      <el-icon><Delete /></el-icon>删除
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination-wrapper" v-if="total > pageSize">
      <el-pagination
        v-model:current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="prev, pager, next"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 上传对话框 -->
    <el-dialog v-model="uploadDialogVisible" title="上传文件" width="500px">
      <el-upload
        ref="uploadRef"
        :auto-upload="false"
        :on-change="handleFileChange"
        :file-list="uploadFileList"
        drag
        multiple
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip">支持任意格式文件，单个文件最大3GB，大文件自动分片上传</div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmUpload" :loading="uploading">
          {{ uploading ? (currentUploadingFile ? `处理中: ${currentUploadingFile} (${uploadProgress}%)` : `上传中... ${uploadProgress}%`) : '开始上传' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 新建文件夹对话框 -->
    <el-dialog v-model="newFolderDialogVisible" title="新建文件夹" width="400px">
      <el-form @submit.prevent="handleCreateFolder">
        <el-form-item label="文件夹名称">
          <el-input v-model="newFolderName" placeholder="请输入文件夹名称" autofocus />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="newFolderDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateFolder">创建</el-button>
      </template>
    </el-dialog>

    <!-- 重命名对话框 -->
    <el-dialog v-model="renameDialogVisible" title="重命名" width="400px">
      <el-form @submit.prevent="handleConfirmRename">
        <el-form-item label="新名称">
          <el-input v-model="newFileName" :placeholder="currentFile?.fileName || currentFile?.folderName || ''" autofocus />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="renameDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmRename">确定</el-button>
      </template>
    </el-dialog>

    <!-- 移动文件对话框 -->
    <el-dialog v-model="moveDialogVisible" title="移动到" width="500px">
      <div class="folder-tree">
        <el-tree
          :data="folderTreeData"
          :props="{ label: 'name', children: 'children' }"
          node-key="id"
          :current-node-key="moveTargetFolderId"
          @node-click="handleFolderSelect"
          default-expand-all
        >
          <template #default="{ node, data }">
            <span class="folder-node">
              <el-icon><Folder /></el-icon>
              <span>{{ node.label }}</span>
            </span>
          </template>
        </el-tree>
      </div>
      <template #footer>
        <el-button @click="moveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmMove">确定移动</el-button>
      </template>
    </el-dialog>

    <!-- 复制文件对话框 -->
    <el-dialog v-model="copyDialogVisible" title="复制到" width="500px">
      <div class="folder-tree">
        <el-tree
          :data="folderTreeData"
          :props="{ label: 'name', children: 'children' }"
          node-key="id"
          :current-node-key="copyTargetFolderId"
          @node-click="handleFolderSelectForCopy"
          default-expand-all
        >
          <template #default="{ node }">
            <span class="folder-node">
              <el-icon><Folder /></el-icon>
              <span>{{ node.label }}</span>
            </span>
          </template>
        </el-tree>
      </div>
      <template #footer>
        <el-button @click="copyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirmCopy">确定复制</el-button>
      </template>
    </el-dialog>

    <!-- 隐藏的上传 input -->
    <input
      ref="fileInputRef"
      type="file"
      multiple
      style="display: none"
      @change="handleFileInputChange"
    />

    <!-- 上传任务面板 -->
    <UploadTaskPanel ref="uploadTaskPanelRef" />

    <!-- 分享对话框 -->
    <el-dialog v-model="shareDialogVisible" :title="shareType === 3 ? '批量分享' : '创建分享'" width="520px" @close="resetShareForm">
      <el-form :model="{}" label-width="100px">
        <el-form-item label="分享类型">
          <el-radio-group v-model="shareType" @change="handleShareTypeChange">
            <el-radio :value="1">单个文件</el-radio>
            <el-radio :value="2">单个文件夹</el-radio>
            <el-radio :value="3">批量分享</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 单文件/文件夹选择 -->
        <template v-if="shareType !== 3">
          <el-form-item :label="shareType === 1 ? '选择文件' : '选择文件夹'">
            <div v-if="shareType === 1 && shareTargetId">
              <el-tag type="info">
                <el-icon><Document /></el-icon>
                {{ shareTargetName }}
              </el-tag>
            </div>
            <div v-else-if="shareType === 2 && shareTargetId">
              <el-tag type="warning">
                <el-icon><Folder /></el-icon>
                {{ shareTargetName }}
              </el-tag>
            </div>
            <div v-else class="text-muted">请从列表中选择文件或文件夹</div>
          </el-form-item>
        </template>

        <!-- 批量选择 -->
        <template v-if="shareType === 3">
          <el-form-item label="已选内容">
            <div class="batch-selection">
              <div class="selection-count">
                <el-tag type="info" size="small">文件: {{ batchSelectedFiles.length }}个</el-tag>
                <el-tag type="warning" size="small">文件夹: {{ batchSelectedFolders.length }}个</el-tag>
              </div>
              <div v-if="batchSelectedFiles.length === 0 && batchSelectedFolders.length === 0" class="text-muted">
                请先选择要分享的文件或文件夹
              </div>
            </div>
          </el-form-item>
        </template>

        <el-form-item label="访问密码">
          <el-input
            v-model="sharePassword"
            placeholder="留空则无密码，4-20位"
            show-password
            clearable
          />
        </el-form-item>
        <el-form-item label="过期时间">
          <el-select v-model="shareExpireDays" placeholder="请选择过期时间">
            <el-option :value="0" label="永不过期" />
            <el-option :value="1" label="1天后" />
            <el-option :value="7" label="7天后" />
            <el-option :value="30" label="30天后" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="shareDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleShare" :loading="shareLoading">创建分享</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import SparkMD5 from 'spark-md5'
import {
  Upload,
  FolderAdd,
  MoreFilled,
  Download,
  Star,
  StarFilled,
  Edit,
  Delete,
  FolderOpened,
  DocumentCopy,
  Folder,
  UploadFilled,
  Document,
  Picture,
  VideoCamera,
  Headset,
  OfficeBuilding,
  Tickets,
  Share,
  Search,
} from '@element-plus/icons-vue'
import {
  getFileList,
  uploadFile,
  checkFile,
  deleteFile,
  batchDeleteFiles,
  renameFile,
  toggleStar,
  moveFile,
  copyFile,
  searchFiles,
  initUpload,
  uploadChunk,
  mergeChunks,
  getUploadStatus,
  downloadFile,
  batchDownloadFiles,
} from '@/api/file'
import {
  createFolder,
  getFolderList,
  getFolderTree,
  getBreadcrumb,
  deleteFolder,
  renameFolder,
  toggleFolderStar,
  moveFolder,
  batchDeleteFolders,
  searchFolders,
  downloadFolder,
} from '@/api/folder'
import { createShare } from '@/api/share'
import { getRecycleBinStats } from '@/api/recycle'
import type { FileInfo, CHUNK_SIZE, CONCURRENT_UPLOADS } from '@/types/file'
import type { FolderInfo, FolderTreeNode, BreadcrumbItem } from '@/api/folder'
import { useUserStore } from '@/stores/user'
import { useUploadTaskStore } from '@/stores/uploadTask'
import UploadTaskPanel from '@/components/UploadTaskPanel.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const uploadTaskStore = useUploadTaskStore()

// 状态
const loading = ref(false)
const fileList = ref<FileInfo[]>([])
const folderList = ref<FolderInfo[]>([])
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const currentFolderId = ref<number>(0)
const searchKeyword = ref('')
const breadcrumbsList = ref<BreadcrumbItem[]>([])
const folderTreeData = ref<FolderTreeNode[]>([])

// 对话框状态
const uploadDialogVisible = ref(false)
const newFolderDialogVisible = ref(false)
const renameDialogVisible = ref(false)
const moveDialogVisible = ref(false)
const copyDialogVisible = ref(false)
const shareDialogVisible = ref(false)

// 分享相关状态
const shareType = ref(1) // 1-文件，2-文件夹，3-批量
const shareTargetId = ref<number | null>(null)
const shareTargetName = ref('')
const sharePassword = ref('')
const shareExpireDays = ref(0)
const shareLoading = ref(false)
const batchSelectedFiles = ref<FileInfo[]>([])
const batchSelectedFolders = ref<FolderInfo[]>([])

// 表单状态
const uploadFileList = ref<File[]>([])
const newFolderName = ref('')
const newFileName = ref('')
const currentFile = ref<FileInfo | null>(null)
const moveTargetFolderId = ref(0)
const copyTargetFolderId = ref(0)
const uploading = ref(false)
const uploadProgress = ref(0)
const currentUploadingFile = ref('') // 当前正在上传的文件名

// 批量选择状态
interface SelectedItem {
  id: number
  type: 'file' | 'folder'
}
const selectedItems = ref<SelectedItem[]>([])

// 移动操作相关
const moveOperationType = ref<'file' | 'folder' | null>(null)

// Refs
const fileInputRef = ref<HTMLInputElement | null>(null)
const uploadRef = ref()
const uploadTaskPanelRef = ref()

// 面包屑
const breadcrumbs = computed(() => {
  return breadcrumbsList.value
})

// 获取文件图标组件
const getFileIcon = (fileType: string) => {
  if (fileType.startsWith('image')) return Picture
  if (fileType.startsWith('video')) return VideoCamera
  if (fileType.startsWith('audio')) return Headset
  if (fileType.includes('word') || fileType.includes('document')) return OfficeBuilding
  if (fileType.includes('sheet') || fileType.includes('excel')) return Tickets
  return Document
}

// 获取文件图标 class
const getFileIconClass = (fileType: string) => {
  if (fileType.startsWith('image')) return 'icon-picture'
  if (fileType.startsWith('video')) return 'icon-video'
  if (fileType.startsWith('audio')) return 'icon-audio'
  if (fileType.includes('word') || fileType.includes('document')) return 'icon-doc'
  if (fileType.includes('sheet') || fileType.includes('excel')) return 'icon-sheet'
  return 'icon-default'
}

// 格式化时间
const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 格式化文件大小
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// ========== 批量选择相关 ==========

// 全选状态
const isAllSelected = computed(() => {
  const totalCount = fileList.value.length + folderList.value.length
  return totalCount > 0 && selectedItems.value.length === totalCount
})

// 半选状态（部分选中）
const isIndeterminate = computed(() => {
  const totalCount = fileList.value.length + folderList.value.length
  return selectedItems.value.length > 0 && selectedItems.value.length < totalCount
})

// 检查项是否被选中
const isItemSelected = (id: number, type: 'file' | 'folder') => {
  return selectedItems.value.some(item => item.id === id && item.type === type)
}

// 切换选择状态
const toggleItemSelection = (id: number, type: 'file' | 'folder') => {
  const index = selectedItems.value.findIndex(item => item.id === id && item.type === type)
  if (index > -1) {
    selectedItems.value.splice(index, 1)
  } else {
    selectedItems.value.push({ id, type })
  }
}

// 全选/取消全选
const handleSelectAll = (checked: boolean) => {
  if (checked) {
    // 选中所有
    selectedItems.value = [
      ...fileList.value.map(f => ({ id: f.id, type: 'file' as const })),
      ...folderList.value.map(f => ({ id: f.id, type: 'folder' as const }))
    ]
  } else {
    // 取消全选
    selectedItems.value = []
  }
}

// 清空选择
const handleClearSelection = () => {
  selectedItems.value = []
}

// 批量移动
const handleBatchMove = async () => {
  moveTargetFolderId.value = 0
  await loadFolderTree()
  moveDialogVisible.value = true
}

// 批量复制
const handleBatchCopy = async () => {
  copyTargetFolderId.value = 0
  await loadFolderTree()
  copyDialogVisible.value = true
}

// 批量下载
const handleBatchDownload = async () => {
  const fileIds = selectedItems.value
    .filter(i => i.type === 'file')
    .map(i => i.id)

  if (fileIds.length === 0) {
    ElMessage.warning('请选择要下载的文件')
    return
  }

  try {
    await batchDownloadFiles(fileIds)
  } catch (error) {
    ElMessage.error('下载失败')
  }
}

// 批量删除
const handleBatchDelete = async () => {
  if (selectedItems.value.length === 0) return

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedItems.value.length} 个项目吗？`,
      '批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    let deleteSuccess = 0
    let deleteFailed = 0

    // 分离文件和文件夹
    const fileIds = selectedItems.value.filter(i => i.type === 'file').map(i => i.id)
    const folderIds = selectedItems.value.filter(i => i.type === 'folder').map(i => i.id)

    // 并行删除文件和文件夹
    const promises: Promise<any>[] = []

    if (fileIds.length > 0) {
      promises.push(
        batchDeleteFiles(fileIds).then(res => {
          if (res.code === 200) {
            deleteSuccess += res.data.successCount
            deleteFailed += res.data.failCount
          }
        }).catch(() => {
          deleteFailed += fileIds.length
        })
      )
    }

    if (folderIds.length > 0) {
      promises.push(
        batchDeleteFolders(folderIds).then(res => {
          if (res.code === 200) {
            deleteSuccess += res.data.successCount
            deleteFailed += res.data.failCount
          }
        }).catch(() => {
          deleteFailed += folderIds.length
        })
      )
    }

    await Promise.all(promises)

    if (deleteSuccess > 0) {
      ElMessage.success(`成功删除 ${deleteSuccess} 个项目`)
    }
    if (deleteFailed > 0) {
      ElMessage.error(`${deleteFailed} 个项目删除失败`)
    }

    // 清空选择并刷新列表
    selectedItems.value = []
    loadFiles()
    loadFolderTree()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('批量删除失败:', error)
    }
  }
}

// ========== 分享相关 ==========

// 打开分享对话框
const openShareDialog = () => {
  // 如果有选中的项目，判断是否批量
  if (selectedItems.value.length > 0) {
    // 收集选中的文件和文件夹
    batchSelectedFiles.value = fileList.value.filter(f =>
      selectedItems.value.some(i => i.id === f.id && i.type === 'file')
    )
    batchSelectedFolders.value = folderList.value.filter(f =>
      selectedItems.value.some(i => i.id === f.id && i.type === 'folder')
    )

    // 如果选中多个项目，使用批量分享
    if (selectedItems.value.length > 1) {
      shareType.value = 3
      shareTargetId.value = null
      shareTargetName.value = ''
    } else {
      // 只选中一个项目
      const firstItem = selectedItems.value[0]
      if (firstItem.type === 'file') {
        const file = fileList.value.find(f => f.id === firstItem.id)
        if (file) {
          openShareDialogForFile(file)
          return
        }
      } else {
        const folder = folderList.value.find(f => f.id === firstItem.id)
        if (folder) {
          openShareDialogForFolder(folder)
          return
        }
      }
    }
  } else {
    // 没有选中项目
    shareType.value = 1
    shareTargetId.value = null
    shareTargetName.value = ''
    batchSelectedFiles.value = []
    batchSelectedFolders.value = []
  }

  sharePassword.value = ''
  shareExpireDays.value = 0
  shareDialogVisible.value = true
}

// 打开文件分享对话框
const openShareDialogForFile = (file: FileInfo) => {
  shareType.value = 1
  shareTargetId.value = file.id
  shareTargetName.value = file.fileName
  sharePassword.value = ''
  shareExpireDays.value = 0
  batchSelectedFiles.value = [file]
  batchSelectedFolders.value = []
  shareDialogVisible.value = true
}

// 打开文件夹分享对话框
const openShareDialogForFolder = (folder: FolderInfo) => {
  shareType.value = 2
  shareTargetId.value = folder.id
  shareTargetName.value = folder.folderName
  sharePassword.value = ''
  shareExpireDays.value = 0
  batchSelectedFiles.value = []
  batchSelectedFolders.value = [folder]
  shareDialogVisible.value = true
}

// 批量分享
const handleBatchShare = () => {
  if (selectedItems.value.length === 0) return

  // 收集选中的文件和文件夹
  batchSelectedFiles.value = fileList.value.filter(f =>
    selectedItems.value.some(i => i.id === f.id && i.type === 'file')
  )
  batchSelectedFolders.value = folderList.value.filter(f =>
    selectedItems.value.some(i => i.id === f.id && i.type === 'folder')
  )

  // 如果选中多个项目，使用批量分享
  if (selectedItems.value.length > 1) {
    shareType.value = 3
    shareTargetId.value = null
    shareTargetName.value = ''
  } else {
    // 只选中一个项目
    for (const item of selectedItems.value) {
      if (item.type === 'file') {
        const file = fileList.value.find(f => f.id === item.id)
        if (file) {
          openShareDialogForFile(file)
          return
        }
      } else {
        const folder = folderList.value.find(f => f.id === item.id)
        if (folder) {
          openShareDialogForFolder(folder)
          return
        }
      }
    }
  }

  sharePassword.value = ''
  shareExpireDays.value = 0
  shareDialogVisible.value = true
}

// 分享类型切换
const handleShareTypeChange = () => {
  if (shareType.value !== 3) {
    // 切换到单文件/文件夹模式，清空批量选择
    if (selectedItems.value.length > 1) {
      // 如果有多个选中项，切换到批量模式
      shareType.value = 3
    }
  }
}

// 创建分享
const handleShare = async () => {
  // 验证
  if (shareType.value === 1 && !shareTargetId.value) {
    ElMessage.warning('请先选择一个文件')
    return
  }
  if (shareType.value === 2 && !shareTargetId.value) {
    ElMessage.warning('请先选择一个文件夹')
    return
  }
  if (shareType.value === 3 && batchSelectedFiles.value.length === 0 && batchSelectedFolders.value.length === 0) {
    ElMessage.warning('请先选择要分享的文件或文件夹')
    return
  }

  if (sharePassword.value && (sharePassword.value.length < 4 || sharePassword.value.length > 20)) {
    ElMessage.warning('密码长度必须在4-20位之间')
    return
  }

  shareLoading.value = true
  try {
    let res

    if (shareType.value === 3) {
      // 批量分享
      res = await createShare({
        shareType: 3,
        fileIds: batchSelectedFiles.value.map(f => f.id),
        folderIds: batchSelectedFolders.value.map(f => f.id),
        password: sharePassword.value || undefined,
        expireDays: shareExpireDays.value,
      })
    } else {
      // 单文件/文件夹分享
      res = await createShare({
        shareType: shareType.value,
        fileId: shareType.value === 1 ? shareTargetId.value : null,
        folderId: shareType.value === 2 ? shareTargetId.value : null,
        password: sharePassword.value || undefined,
        expireDays: shareExpireDays.value,
      })
    }

    if (res.code === 200) {
      const shareUrl = `${window.location.origin}/share/${res.data.shareCode}`
      const itemCount = res.data.itemCount || (batchSelectedFiles.value.length + batchSelectedFolders.value.length)
      await ElMessageBox.alert(
        `<p>分享创建成功！</p>
         <p style="margin-top: 12px;">分享链接：<a href="${shareUrl}" target="_blank">${shareUrl}</a></p>
         <p style="margin-top: 8px;">分享码：<strong>${res.data.shareCode}</strong></p>
         <p style="margin-top: 8px;">分享项目：<strong>${itemCount} 个</strong></p>
         ${res.data.hasPassword ? '<p style="color: #f59e0b; margin-top: 8px;">此分享已设置密码</p>' : ''}`,
        '分享成功',
        {
          confirmButtonText: '复制链接',
          cancelButtonText: '关闭',
          dangerouslyUseHTMLString: true,
        }
      ).then(() => {
        // 优先使用 Clipboard API
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(shareUrl).then(() => {
            ElMessage.success('链接已复制到剪贴板')
          }).catch(() => {
            fallbackCopyTextToClipboard(shareUrl)
          })
        } else {
          // 降级方案：使用传统方法
          fallbackCopyTextToClipboard(shareUrl)
        }
      }).catch(() => {})

      shareDialogVisible.value = false
      resetShareForm()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('创建分享失败:', error)
      ElMessage.error(error.response?.data?.message || '创建分享失败')
    }
  } finally {
    shareLoading.value = false
  }
}

// 重置分享表单
const resetShareForm = () => {
  shareType.value = 1
  shareTargetId.value = null
  shareTargetName.value = ''
  sharePassword.value = ''
  shareExpireDays.value = 0
  batchSelectedFiles.value = []
  batchSelectedFolders.value = []
}

// 加载文件列表
const loadFiles = async () => {
  loading.value = true
  try {
    // 并行加载文件列表和文件夹列表
    const [fileRes, folderRes] = await Promise.all([
      searchKeyword.value
        ? searchFiles(searchKeyword.value, currentFolderId.value, currentPage.value, pageSize.value)
        : getFileList(currentFolderId.value, currentPage.value, pageSize.value),
      searchKeyword.value
        ? searchFolders(searchKeyword.value, 0, 1, 100)
        : getFolderList(currentFolderId.value, 1, 100)
    ])

    if (fileRes.code === 200) {
      fileList.value = fileRes.data.list || []
      total.value = fileRes.data.total || 0
    }

    if (folderRes.code === 200) {
      folderList.value = folderRes.data.list || []
    }

    // 清空选择状态
    selectedItems.value = []
  } catch (error) {
    console.error('加载列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载面包屑
const loadBreadcrumbs = async (folderId: number) => {
  try {
    if (folderId === 0) {
      // 根目录只显示"全部文件"
      breadcrumbsList.value = [{ id: 0, name: '全部文件', folderPath: '' }]
      return
    }
    const res = await getBreadcrumb(folderId)
    if (res.code === 200 && res.data?.breadcrumbs) {
      // 后端已经包含根目录"全部文件"，直接使用后端数据
      breadcrumbsList.value = res.data.breadcrumbs.map(item => ({
        id: item.id,
        name: item.folderName,
        folderPath: '',
      }))
    }
  } catch (error) {
    console.error('加载面包屑失败:', error)
  }
}

// 转换后端文件夹树数据格式
const convertFolderTree = (nodes: any[]): FolderTreeNode[] => {
  return nodes.map(node => ({
    id: node.id,
    name: node.folderName,
    children: node.children ? convertFolderTree(node.children) : []
  }))
}

// 加载文件夹树
const loadFolderTree = async () => {
  try {
    const res = await getFolderTree()
    if (res.code === 200 && res.data?.tree) {
      const treeData = convertFolderTree(res.data.tree)
      // 添加根目录选项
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

// 上传文件 - 直接显示对话框
const handleUpload = () => {
  // 清空之前的文件列表
  uploadFileList.value = []
  uploadDialogVisible.value = true
}

// el-upload 文件选择变化时的处理
const handleFileChange = (file: any, files: any[]) => {
  // 检查文件大小（3GB限制）
  const MAX_FILE_SIZE = 3 * 1024 * 1024 * 1024 // 3GB
  const oversizedFiles: string[] = []
  
  files.forEach((f: any) => {
    if (f.raw && f.raw.size > MAX_FILE_SIZE) {
      oversizedFiles.push(f.name)
    }
  })
  
  if (oversizedFiles.length > 0) {
    ElMessage.error(`以下文件超过3GB，无法上传：\n${oversizedFiles.join('\n')}`)
    // 过滤掉超大文件
    const validFiles = files.filter((f: any) => !f.raw || f.raw.size <= MAX_FILE_SIZE)
    uploadFileList.value = validFiles.map((f: any) => f.raw)
  } else {
    uploadFileList.value = files.map((f: any) => f.raw)
  }
}

const handleConfirmUpload = async () => {
  if (uploadFileList.value.length === 0) {
    ElMessage.warning('请选择要上传的文件')
    return
  }

  // ========== 上传前预计算空间（在计算MD5之前）==========
  try {
    // 1. 获取回收站统计信息
    const recycleStatsRes = await getRecycleBinStats()
    const recycleSize = recycleStatsRes?.data?.totalSize || 0

    // 2. 计算新文件总大小
    const newFilesSize = uploadFileList.value.reduce((sum, file) => sum + file.size, 0)

    // 3. 获取当前用户已用空间和存储限制
    const currentUsed = userStore.storageInfo?.storageUsed || 0
    const storageLimit = userStore.storageInfo?.storageLimit || 0

    // 4. 预计算总空间：已用空间 + 回收站空间 + 新文件大小
    const totalWillUsed = currentUsed + newFilesSize

    // 5. 检查是否超出限制（包含回收站）
    if (totalWillUsed > storageLimit) {
      const exceedSize = totalWillUsed - storageLimit
      ElMessage.error(
        `存储空间不足！当前已用 ${formatFileSize(currentUsed)}，回收站占用 ${formatFileSize(recycleSize)}，新文件需要 ${formatFileSize(newFilesSize)}，将超出限制 ${formatFileSize(exceedSize)}`
      )
      return
    }
  } catch (error) {
    console.error('获取存储信息失败:', error)
    ElMessage.error('获取存储信息失败，请稍后重试')
    return
  }

  // 关闭对话框，显示任务面板
  uploadDialogVisible.value = false
  uploadTaskPanelRef.value?.show()

  let successCount = 0
  let failCount = 0
  const totalFiles = uploadFileList.value.length

  // 大文件阈值，50MB以上使用分片上传
  const LARGE_FILE_THRESHOLD = 50 * 1024 * 1024
  const CONCURRENT_UPLOADS = 3 // 最多同时上传3个文件

  // 第一步：创建所有任务（显示在队列中）
  const tasks: Array<{ file: File; task: any }> = []
  for (let i = 0; i < totalFiles; i++) {
    const file = uploadFileList.value[i]
    const task = uploadTaskStore.createTask(file)
    if (task) {
      tasks.push({ file, task })
    }
  }

  // 第二步：并发上传文件
  const uploadSingleFile = async ({ file, task }: { file: File; task: any }) => {
    try {
      // 更新任务状态为上传中
      uploadTaskStore.updateTaskProgress(task.id, 0, 'uploading')
      
      // 计算MD5（带进度）- 需要支持取消
      const md5 = await calculateFileMD5WithCancel(file, task.id, (percent) => {
        // MD5 计算阶段显示 1-10% 的进度
        const md5Progress = 1 + Math.round(percent * 0.09)
        uploadTaskStore.updateTaskProgress(task.id, md5Progress)
      })

      // 秒传检查
      const checkRes = await checkFile({
        fileMd5: md5,
        fileName: file.name,
        fileSize: file.size,
        folderId: currentFolderId.value,
      })

      if (checkRes.code === 200 && checkRes.data?.isSecondUpload) {
        uploadTaskStore.completeTask(task.id)
        successCount++
        ElMessage.success(`文件 ${file.name} 秒传成功！`)
        return true
      }

      // 根据文件大小选择上传方式
      if (file.size > LARGE_FILE_THRESHOLD) {
        // 分片上传
        await chunkedUploadWithTask(file, currentFolderId.value, md5, task.id, (percent) => {
          const uploadProgress = 10 + Math.round(percent * 0.89)
          uploadTaskStore.updateTaskProgress(task.id, uploadProgress)
        })
      } else {
        // 普通上传
        await uploadFileWithTask(file, currentFolderId.value, task.id, (percent) => {
          const uploadProgress = 10 + Math.round(percent * 0.89)
          uploadTaskStore.updateTaskProgress(task.id, uploadProgress)
        })
      }
      
      // 完成任务
      uploadTaskStore.completeTask(task.id)
      successCount++
      return true
    } catch (error: any) {
      // 如果是取消操作，标记为已取消而不是失败
      if (error.message === '上传已取消') {
        uploadTaskStore.failTask(task.id)
        console.log(`文件 ${file.name} 上传已取消`)
      } else {
        // 标记任务失败
        uploadTaskStore.failTask(task.id)
        failCount++
        console.error(`上传文件 ${file.name} 失败:`, error)
        ElMessage.error(`文件 ${file.name} 上传失败`)
      }
      return false
    }
  }

  // 并发控制：分批上传
  for (let i = 0; i < tasks.length; i += CONCURRENT_UPLOADS) {
    const batch = tasks.slice(i, i + CONCURRENT_UPLOADS)
    await Promise.all(batch.map(uploadSingleFile))
  }

  if (successCount > 0) {
    ElMessage.success(`成功上传 ${successCount} 个文件`)
    // 刷新用户存储空间信息
    await userStore.fetchStorageInfo()
  }
  if (failCount > 0) {
    ElMessage.error(`${failCount} 个文件上传失败`)
  }

  loadFiles()
}

/**
 * 带任务管理的分片上传
 */
const chunkedUpload = async (
  file: File,
  folderId: number,
  md5: string,
  onProgress?: (percent: number) => void
) => {
  const CHUNK_SIZE = 5 * 1024 * 1024 // 5MB
  const CONCURRENT_UPLOADS = 4 // 增加并发数提高上传速度

  // 1. 计算分片数
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE)

  // 2. 初始化上传
  const initRes = await initUpload({
    fileName: file.name,
    fileSize: file.size,
    totalChunks,
    fileMd5: md5,
    folderId,
  })

  if (initRes.code !== 200) {
    throw new Error(initRes.message || '初始化上传失败')
  }

  const uploadId = initRes.data?.uploadId
  const uploadedChunks: number[] = initRes.data?.uploadedChunks || []

  if (!uploadId) {
    throw new Error('初始化上传失败：未获取到uploadId')
  }

  // 3. 获取需要上传的分片
  const chunksToUpload: { index: number; chunk: Blob }[] = []
  for (let i = 0; i < totalChunks; i++) {
    if (!uploadedChunks.includes(i)) {
      const start = i * CHUNK_SIZE
      const end = Math.min(start + CHUNK_SIZE, file.size)
      chunksToUpload.push({
        index: i,
        chunk: file.slice(start, end),
      })
    }
  }

  // 4. 并发上传分片
  let uploadedCount = uploadedChunks.length
  
  // 立即显示初始进度（1%），让用户知道上传已开始
  if (onProgress && totalChunks > 0) {
    onProgress(1)
  }

  const uploadChunkWithRetry = async (chunkInfo: { index: number; chunk: Blob }, retries = 5) => {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        await uploadChunk(uploadId, chunkInfo.index, chunkInfo.chunk)
        return true
      } catch (error) {
        if (attempt === retries - 1) throw error
        // 指数退避，等待时间递增
        await new Promise(resolve => setTimeout(resolve, 2000 * Math.pow(2, attempt)))
      }
    }
    return false
  }

  // 并发控制：同时最多上传4个分片
  for (let i = 0; i < chunksToUpload.length; i += CONCURRENT_UPLOADS) {
    const batch = chunksToUpload.slice(i, i + CONCURRENT_UPLOADS)
    await Promise.all(batch.map(chunkInfo =>
      uploadChunkWithRetry(chunkInfo).then(() => {
        uploadedCount++
        if (onProgress) {
          // 进度从 1% 到 99%，留 1% 给合并操作
          const percent = Math.min(99, Math.round((uploadedCount / totalChunks) * 98) + 1)
          onProgress(percent)
        }
      }).catch(err => {
        throw err // 重新抛出错误以便外层捕获
      })
    ))
  }

  // 5. 合并分片
  const mergeRes = await mergeChunks({
    uploadId,
    fileName: file.name,
    folderId,
  })

  if (mergeRes.code !== 200) {
    throw new Error(mergeRes.message || '合并文件失败')
  }

  return mergeRes.data
}

/**
 * 带任务管理的分片上传
 */
const chunkedUploadWithTask = async (
  file: File,
  folderId: number,
  md5: string,
  taskId: string,
  onProgress?: (percent: number) => void
) => {
  const CHUNK_SIZE = 5 * 1024 * 1024 // 5MB
  const CONCURRENT_UPLOADS = 4 // 增加并发数提高上传速度

  // 从 Store 获取任务的 abortController
  const uploadTaskStore = useUploadTaskStore()
  const task = uploadTaskStore.tasks.find(t => t.id === taskId)
  const signal = task?.abortController?.signal

  // 检查是否已取消
  if (signal?.aborted) {
    throw new Error('上传已取消')
  }

  // 1. 计算分片数
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE)

  // 2. 初始化上传
  const initRes = await initUpload({
    fileName: file.name,
    fileSize: file.size,
    totalChunks,
    fileMd5: md5,
    folderId,
  })

  if (initRes.code !== 200) {
    throw new Error(initRes.message || '初始化上传失败')
  }

  const uploadId = initRes.data?.uploadId
  const uploadedChunks: number[] = initRes.data?.uploadedChunks || []

  if (!uploadId) {
    throw new Error('初始化上传失败：未获取到uploadId')
  }

  // 3. 获取需要上传的分片
  const chunksToUpload: { index: number; chunk: Blob }[] = []
  for (let i = 0; i < totalChunks; i++) {
    if (!uploadedChunks.includes(i)) {
      const start = i * CHUNK_SIZE
      const end = Math.min(start + CHUNK_SIZE, file.size)
      chunksToUpload.push({
        index: i,
        chunk: file.slice(start, end),
      })
    }
  }

  // 4. 并发上传分片
  let uploadedCount = uploadedChunks.length
  
  // 立即显示初始进度（1%），让用户知道上传已开始
  if (onProgress && totalChunks > 0) {
    onProgress(1)
  }

  const uploadChunkWithRetry = async (chunkInfo: { index: number; chunk: Blob }, retries = 5) => {
    for (let attempt = 0; attempt < retries; attempt++) {
      // 检查是否已取消
      if (signal?.aborted) {
        throw new Error('上传已取消')
      }
      
      try {
        await uploadChunk(uploadId, chunkInfo.index, chunkInfo.chunk)
        return true
      } catch (error) {
        // 如果是取消操作，直接抛出
        if (signal?.aborted) {
          throw new Error('上传已取消')
        }
        if (attempt === retries - 1) throw error
        // 指数退避，等待时间递增
        await new Promise(resolve => setTimeout(resolve, 2000 * Math.pow(2, attempt)))
      }
    }
    return false
  }

  // 并发控制：同时最多上传4个分片
  for (let i = 0; i < chunksToUpload.length; i += CONCURRENT_UPLOADS) {
    // 检查是否已取消
    if (signal?.aborted) {
      throw new Error('上传已取消')
    }
    
    const batch = chunksToUpload.slice(i, i + CONCURRENT_UPLOADS)
    await Promise.all(batch.map(chunkInfo =>
      uploadChunkWithRetry(chunkInfo).then(() => {
        uploadedCount++
        if (onProgress) {
          // 进度从 1% 到 99%，留 1% 给合并操作
          const percent = Math.min(99, Math.round((uploadedCount / totalChunks) * 98) + 1)
          onProgress(percent)
        }
      }).catch(err => {
        throw err // 重新抛出错误以便外层捕获
      })
    ))
  }

  // 5. 合并分片前再次检查
  if (signal?.aborted) {
    throw new Error('上传已取消')
  }
  
  const mergeRes = await mergeChunks({
    uploadId,
    fileName: file.name,
    folderId,
  })

  if (mergeRes.code !== 200) {
    throw new Error(mergeRes.message || '合并文件失败')
  }

  return mergeRes.data
}

/**
 * 带任务管理的普通上传
 */
const uploadFileWithTask = async (
  file: File,
  folderId: number,
  taskId: string,
  onProgress?: (percent: number) => void
) => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('folderId', folderId.toString())

  // 从 Store 获取任务的 abortController
  const uploadTaskStore = useUploadTaskStore()
  const task = uploadTaskStore.tasks.find(t => t.id === taskId)
  const signal = task?.abortController?.signal

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    
    // 监听上传进度
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable && onProgress) {
        const percent = Math.round((e.loaded / e.total) * 100)
        onProgress(percent)
      }
    })

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText)
          resolve(response)
        } catch (error) {
          reject(error)
        }
      } else {
        reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`))
      }
    })

    xhr.addEventListener('error', () => {
      reject(new Error('网络错误'))
    })

    xhr.addEventListener('abort', () => {
      reject(new Error('上传已取消'))
    })

    xhr.open('POST', '/api/file/upload')
    
    // 添加 token
    const token = localStorage.getItem('accessToken')
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    }
    
    xhr.send(formData)
    
    // 如果已经有取消信号，立即中止
    if (signal?.aborted) {
      xhr.abort()
    }
  })
}

// 计算文件 MD5（分片读取，支持大文件）
const calculateFileMD5 = (file: File, onProgress?: (percent: number) => void): Promise<string> => {
  return new Promise((resolve, reject) => {
    const chunkSize = 2 * 1024 * 1024 // 每片2MB
    const chunks = Math.ceil(file.size / chunkSize)
    let currentChunk = 0
    const spark = new SparkMD5.ArrayBuffer()

    const reader = new FileReader()

    reader.onload = (e) => {
      spark.append(e.target?.result as ArrayBuffer)
      currentChunk++

      // 更新进度
      if (onProgress) {
        const percent = Math.round((currentChunk / chunks) * 100)
        onProgress(percent)
      }

      if (currentChunk < chunks) {
        loadNext()
      } else {
        resolve(spark.end())
      }
    }

    reader.onerror = () => {
      reject(new Error('读取文件失败'))
    }

    const loadNext = () => {
      const start = currentChunk * chunkSize
      const end = Math.min(start + chunkSize, file.size)
      reader.readAsArrayBuffer(file.slice(start, end))
    }

    loadNext()
  })
}

// 计算文件 MD5（支持取消）
const calculateFileMD5WithCancel = (file: File, taskId: string, onProgress?: (percent: number) => void): Promise<string> => {
  return new Promise((resolve, reject) => {
    const uploadTaskStore = useUploadTaskStore()
    const task = uploadTaskStore.tasks.find(t => t.id === taskId)
    const signal = task?.abortController?.signal

    // 检查是否已取消
    if (signal?.aborted) {
      reject(new Error('上传已取消'))
      return
    }

    const chunkSize = 2 * 1024 * 1024 // 每片2MB
    const chunks = Math.ceil(file.size / chunkSize)
    let currentChunk = 0
    const spark = new SparkMD5.ArrayBuffer()

    const reader = new FileReader()

    reader.onload = (e) => {
      // 每次读取后检查是否取消
      if (signal?.aborted) {
        reject(new Error('上传已取消'))
        return
      }

      spark.append(e.target?.result as ArrayBuffer)
      currentChunk++

      // 更新进度
      if (onProgress) {
        const percent = Math.round((currentChunk / chunks) * 100)
        onProgress(percent)
      }

      if (currentChunk < chunks) {
        loadNext()
      } else {
        resolve(spark.end())
      }
    }

    reader.onerror = () => {
      reject(new Error('读取文件失败'))
    }

    const loadNext = () => {
      const start = currentChunk * chunkSize
      const end = Math.min(start + chunkSize, file.size)
      reader.readAsArrayBuffer(file.slice(start, end))
    }

    loadNext()
  })
}

// 新建文件夹
const handleNewFolder = () => {
  newFolderName.value = '新建文件夹'
  newFolderDialogVisible.value = true
}

const handleCreateFolder = async () => {
  if (!newFolderName.value.trim()) {
    ElMessage.warning('请输入文件夹名称')
    return
  }
  try {
    const res = await createFolder({
      folderName: newFolderName.value.trim(),
      parentId: currentFolderId.value,
    })
    if (res.code === 200) {
      ElMessage.success('文件夹创建成功')
      newFolderDialogVisible.value = false
      newFolderName.value = ''
      loadFiles()
    } else {
      // 业务错误，显示后端返回的错误消息
      ElMessage.error(res.message || '创建文件夹失败')
    }
  } catch (error: any) {
    console.error('创建文件夹失败:', error)
    ElMessage.error(error?.message || '创建文件夹失败')
  }
}

// 打开文件/文件夹
const handleOpenFile = (file: FileInfo) => {
  // 文件操作
  ElMessage.info('双击打开文件')
}

// 打开文件夹
const handleOpenFolder = (folder: FolderInfo) => {
  // 使用 router.push 进入文件夹
  router.push({ path: '/files', query: { folderId: folder.id.toString() } })
}

// 文件夹操作命令
const handleFolderCommand = (command: string, folder: FolderInfo) => {
  currentFile.value = folder as any
  switch (command) {
    case 'folder-download':
      handleFolderDownload(folder)
      break
    case 'folder-share':
      openShareDialogForFolder(folder)
      break
    case 'folder-star':
      handleFolderToggleStar(folder)
      break
    case 'folder-rename':
      handleFolderRename(folder)
      break
    case 'folder-move':
      handleFolderMove([folder.id])
      break
    case 'folder-delete':
      handleFolderDelete(folder)
      break
  }
}

// 文件夹下载
const handleFolderDownload = async (folder: FolderInfo) => {
  try {
    downloadFolder(folder.id, folder.folderName)
  } catch (error) {
    ElMessage.error('下载失败')
  }
}

// 文件夹收藏/取消收藏
const handleFolderToggleStar = async (folder: FolderInfo) => {
  try {
    const res = await toggleFolderStar(folder.id)
    if (res.code === 200) {
      folder.isStarred = res.data.isStarred
      ElMessage.success(res.data.isStarred === 1 ? '已收藏' : '已取消收藏')
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '操作失败')
  }
}

// 文件夹重命名
const handleFolderRename = (folder: FolderInfo) => {
  currentFile.value = folder as any
  newFileName.value = folder.folderName
  renameDialogVisible.value = true
}

// 文件夹移动
const handleFolderMove = async (folderIds: number[]) => {
  // 添加到已选项中
  folderIds.forEach(id => {
    if (!selectedItems.value.some(i => i.id === id && i.type === 'folder')) {
      selectedItems.value.push({ id, type: 'folder' })
    }
  })
  moveOperationType.value = 'folder'
  moveTargetFolderId.value = 0
  await loadFolderTree()
  moveDialogVisible.value = true
}

// 文件夹删除
const handleFolderDelete = async (folder: FolderInfo) => {
  try {
    await ElMessageBox.confirm(`确定要删除文件夹 "${folder.folderName}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    const res = await deleteFolder(folder.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadFiles()
      loadFolderTree()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error?.message || '删除失败')
    }
  }
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  loadFiles()
}

const handleSearchClear = () => {
  searchKeyword.value = ''
  loadFiles()
  loadFolderTree()
}

// 操作命令
const handleCommand = (command: string, file: FileInfo) => {
  currentFile.value = file
  switch (command) {
    case 'download':
      handleDownload(file)
      break
    case 'star':
      handleToggleStar(file)
      break
    case 'rename':
      handleRename(file)
      break
    case 'move':
      handleMove([file.id])
      break
    case 'copy':
      handleCopy([file.id])
      break
    case 'share':
      openShareDialogForFile(file)
      break
    case 'delete':
      handleDelete(file)
      break
  }
}

// 下载文件
const handleDownload = async (file: FileInfo) => {
  try {
    await downloadFile(file.id, file.fileName)
  } catch (error) {
    ElMessage.error('下载失败')
  }
}

// 收藏/取消收藏
const handleToggleStar = async (file: FileInfo) => {
  try {
    const res = await toggleStar(file.id)
    if (res.code === 200) {
      file.isStarred = res.data.isStarred
      ElMessage.success(res.data.isStarred === 1 ? '已收藏' : '已取消收藏')
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '操作失败')
  }
}

// 重命名
const handleRename = (file: FileInfo) => {
  currentFile.value = file
  const ext = file.fileName.includes('.') ? file.fileName.split('.').pop() : ''
  newFileName.value = ext ? file.fileName.replace(`.${ext}`, '') : file.fileName
  renameDialogVisible.value = true
}

const handleConfirmRename = async () => {
  if (!newFileName.value.trim()) {
    ElMessage.warning('请输入名称')
    return
  }
  if (!currentFile.value) return

  try {
    // 判断是文件还是文件夹
    let res: any
    if ('fileName' in currentFile.value) {
      // 文件重命名
      let finalName = newFileName.value
      const ext = currentFile.value.fileName.includes('.') ? currentFile.value.fileName.split('.').pop() : ''
      if (ext && !finalName.includes('.')) {
        finalName = `${finalName}.${ext}`
      }

      res = await renameFile({
        id: currentFile.value.id,
        newFileName: finalName,
      })
      if (res.code === 200) {
        ElMessage.success('重命名成功')
        renameDialogVisible.value = false
        loadFiles()
      } else {
        ElMessage.error(res.message || '重命名失败')
      }
    } else {
      // 文件夹重命名
      res = await renameFolder({
        id: currentFile.value.id,
        newFolderName: newFileName.value.trim(),
      })
      if (res.code === 200) {
        ElMessage.success('重命名成功')
        renameDialogVisible.value = false
        loadFiles()
        loadFolderTree()
      } else {
        ElMessage.error(res.message || '重命名失败')
      }
    }
  } catch (error: any) {
    ElMessage.error(error?.message || '重命名失败')
  }
}

// 移动文件
const handleMove = async (fileIds: number[]) => {
  // 添加到已选项中
  fileIds.forEach(id => {
    if (!selectedItems.value.some(i => i.id === id && i.type === 'file')) {
      selectedItems.value.push({ id, type: 'file' })
    }
  })
  moveOperationType.value = 'file'
  moveTargetFolderId.value = 0
  await loadFolderTree()
  moveDialogVisible.value = true
}

const handleFolderSelect = (data: any) => {
  moveTargetFolderId.value = data.id
}

const handleConfirmMove = async () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning('请选择要移动的项目')
    return
  }

  try {
    // 分离文件和文件夹
    const fileIds = selectedItems.value.filter(i => i.type === 'file').map(i => i.id)
    const folderIds = selectedItems.value.filter(i => i.type === 'folder').map(i => i.id)

    // 文件移动
    if (fileIds.length > 0) {
      const res = await moveFile({
        fileIds,
        targetFolderId: moveTargetFolderId.value,
      })
      if (res.code !== 200) {
        // 显示后端返回的具体错误信息
        ElMessage.error(res.message || '文件移动失败')
        return
      }
    }

    // 文件夹移动
    if (folderIds.length > 0) {
      const res = await moveFolder({
        folderIds,
        targetParentId: moveTargetFolderId.value,
      })
      if (res.code !== 200) {
        ElMessage.error(res.message || '文件夹移动失败')
        return
      }
    }

    ElMessage.success('移动成功')
    moveDialogVisible.value = false
    selectedItems.value = []
    loadFiles()
    loadFolderTree()
  } catch (error: any) {
    console.error('移动失败:', error)
    // 显示具体的错误信息
    ElMessage.error(error?.message || '移动失败')
  }
}

// 复制
const handleCopy = async (fileIds: number[]) => {
  // 添加到已选项中
  fileIds.forEach(id => {
    if (!selectedItems.value.some(i => i.id === id && i.type === 'file')) {
      selectedItems.value.push({ id, type: 'file' })
    }
  })
  copyTargetFolderId.value = 0
  await loadFolderTree()
  copyDialogVisible.value = true
}

const handleFolderSelectForCopy = (data: any) => {
  copyTargetFolderId.value = data.id
}

const handleConfirmCopy = async () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning('请选择要复制的项目')
    return
  }

  try {
    // 只复制文件（后端只支持文件复制，不支持文件夹复制）
    const fileIds = selectedItems.value.filter(i => i.type === 'file').map(i => i.id)

    if (fileIds.length === 0) {
      ElMessage.warning('当前选中的项目不支持复制')
      return
    }

    const res = await copyFile({
      fileIds,
      targetFolderId: copyTargetFolderId.value,
    })
    if (res.code === 200) {
      ElMessage.success(`复制成功 ${res.data.successCount} 个文件`)
      copyDialogVisible.value = false
      selectedItems.value = []
      loadFiles()
    } else {
      ElMessage.error(res.message || '复制失败')
    }
  } catch (error: any) {
    console.error('复制失败:', error)
    ElMessage.error(error?.message || '复制失败')
  }
}

// 删除
const handleDelete = async (file: FileInfo) => {
  try {
    await ElMessageBox.confirm(`确定要删除文件 "${file.fileName}" 吗？删除后可从回收站恢复`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })

    const res = await deleteFile(file.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadFiles()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error?.message || '删除失败')
    }
  }
}

// 降级复制方法（用于非HTTPS环境）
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

// 分页
const handlePageChange = (page: number) => {
  currentPage.value = page
  loadFiles()
}

// 监听路由变化
watch(
  () => route.query.folderId,
  (newFolderId) => {
    currentFolderId.value = newFolderId ? Number(newFolderId) : 0
    currentPage.value = 1
    loadFiles()
    loadBreadcrumbs(currentFolderId.value)
  },
  { immediate: true }
)

// 组件挂载时加载文件夹树
onMounted(() => {
  loadFolderTree()
  loadBreadcrumbs(currentFolderId.value)
})

</script>

<style scoped>
.files-page {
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

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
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
.col-checkbox { width: 40px; display: flex; align-items: center; justify-content: center; }
.col-size { width: 120px; text-align: right; padding-right: 16px; }
.col-date { width: 180px; }
.col-action { width: 60px; text-align: center; }

.file-list-body {
  flex: 1;
  overflow-y: auto;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  gap: 8px;
}

.empty-icon {
  margin-bottom: 8px;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
}

.empty-desc {
  font-size: 13px;
  color: #94a3b8;
  margin-bottom: 12px;
}

.file-list-content {
  padding: 8px 0;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.file-item:hover {
  background-color: #f8fafc;
}

.file-item.folder-item .folder-icon {
  color: #f59e0b;
}

.file-item.file-starred {
  background-color: #fffbeb;
}

.file-item.file-selected {
  background-color: #eff6ff;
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
}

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

.star-icon {
  color: #f59e0b;
  flex-shrink: 0;
}

.file-size {
  width: 120px;
  text-align: right;
  padding-right: 16px;
  color: #64748b;
  font-size: 13px;
}

.file-date {
  width: 180px;
  color: #64748b;
  font-size: 13px;
}

.file-actions {
  width: 60px;
  text-align: center;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 16px 0;
}

.folder-tree {
  max-height: 400px;
  overflow-y: auto;
}

.folder-node {
  display: flex;
  align-items: center;
  gap: 8px;
}

:deep(.el-upload-dragger) {
  padding: 40px 20px;
}

.ml-2 {
  margin-left: 8px;
}

.text-muted {
  color: #94a3b8;
  font-size: 14px;
}

.batch-selection {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selection-count {
  display: flex;
  gap: 8px;
}

/* 平板适配 */
@media (max-width: 1024px) {
  .files-page {
    padding: 16px;
  }
  
  .toolbar {
    padding: 16px;
  }
  
  .toolbar-right .el-input {
    width: 150px !important;
  }
}

/* 手机端适配 */
@media (max-width: 768px) {
  .files-page {
    padding: 12px;
  }
  
  /* 工具栏改为垂直布局 */
  .toolbar {
    padding: 12px;
    flex-direction: column;
    gap: 12px;
  }
  
  .toolbar-left {
    width: 100%;
  }
  
  .toolbar-left :deep(.el-breadcrumb) {
    font-size: 13px;
  }
  
  .toolbar-right {
    width: 100%;
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .toolbar-right .el-input {
    width: 100% !important;
    flex: 1;
    min-width: 120px;
  }
  
  .toolbar-right .el-button {
    flex: 1;
    min-width: 80px;
  }
  
  /* 表格改为卡片布局 */
  .file-list-wrapper {
    padding: 0;
  }
  
  .file-list-header {
    display: none;
  }
  
  .file-item {
    flex-direction: column;
    padding: 14px;
    gap: 10px;
    position: relative;
  }
  
  /* 复选框放在右上角 */
  .col-checkbox {
    position: absolute;
    top: 12px;
    right: 12px;
  }
  
  /* 文件名全宽 */
  .file-name {
    width: 100%;
    padding-right: 40px; /* 为复选框留空间 */
  }
  
  .file-name-text {
    font-size: 14px;
  }
  
  /* 大小、日期横排显示 */
  .file-meta {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    align-items: center;
  }
  
  .file-size,
  .file-date {
    font-size: 12px;
    color: #909399;
    display: inline-flex;
    align-items: center;
  }
  
  .file-size::before {
    content: '大小: ';
    color: #c0c4cc;
    flex-shrink: 0;
  }
  
  .file-date::before {
    content: '修改: ';
    color: #c0c4cc;
    flex-shrink: 0;
  }
  
  .file-actions {
    width: 100%;
    justify-content: flex-end;
    padding-top: 8px;
    border-top: 1px solid #f0f0f0;
  }
  
  /* 批量操作栏 */
  .batch-actions {
    padding: 12px;
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .selected-count {
    width: 100%;
    margin-bottom: 4px;
  }
  
  .batch-actions .el-button {
    flex: 1;
    min-width: 70px;
  }
  
  /* 分页 */
  .pagination-wrapper {
    padding: 12px 0;
  }
  
  .pagination-wrapper :deep(.el-pagination) {
    justify-content: center;
    flex-wrap: wrap;
  }
}

/* 小屏幕手机 */
@media (max-width: 480px) {
  .files-page {
    padding: 10px;
  }
  
  .toolbar {
    padding: 10px;
  }
  
  .file-item {
    padding: 12px;
  }
  
  .file-name-text {
    font-size: 13px;
  }
  
  .file-size,
  .file-date {
    font-size: 11px;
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
  }
  
  /* 文件夹树适配 */
  .folder-tree {
    max-height: 50vh;
    overflow-y: auto;
  }
  
  :deep(.el-tree) {
    font-size: 14px;
  }
  
  /* 表单适配 */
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
  
  /* 底部按钮适配 */
  :deep(.el-dialog__footer) {
    display: flex;
    gap: 8px;
  }
  
  :deep(.el-dialog__footer .el-button) {
    flex: 1;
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
  
  .folder-tree {
    max-height: 40vh;
  }
}
</style>

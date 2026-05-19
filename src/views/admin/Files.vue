<template>
  <div class="admin-files">
    <div class="page-header">
      <h2>文件管理</h2>
      <div class="search-bar">
        <el-input
          v-model="keyword"
          placeholder="搜索所有者用户名"
          clearable
          style="width: 200px"
          @clear="search"
          @keyup.enter="search"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select
          v-model="fileType"
          placeholder="文件分类"
          clearable
          style="width: 140px"
          @change="search"
        >
          <el-option label="全部" value="" />
          <el-option label="图片" value="image" />
          <el-option label="视频" value="video" />
          <el-option label="音频" value="audio" />
          <el-option label="文档" value="doc" />
          <el-option label="其他" value="other" />
        </el-select>
      </div>
    </div>

    <el-card shadow="never">
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="fileName" label="文件名" min-width="180" show-overflow-tooltip />
        <el-table-column prop="ownerUsername" label="所有者" width="120" />
        <el-table-column label="大小" width="100">
          <template #default="{ row }">
            {{ formatSize(row.fileSize) }}
          </template>
        </el-table-column>
        <el-table-column prop="fileType" label="类型" width="90">
          <template #default="{ row }">
            <el-tag size="small">{{ typeLabel(row.fileType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="上传时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-popconfirm
              title="此操作将物理删除该文件，不可恢复。确定删除？"
              confirm-button-text="删除"
              cancel-button-text="取消"
              confirm-button-type="danger"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button size="small" type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="page"
          :page-size="size"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="fetchData"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getAdminFiles, deleteAdminFile, type AdminFileItem } from '@/api/admin'

const loading = ref(false)
const keyword = ref('')
const fileType = ref('')
const page = ref(1)
const size = ref(20)
const total = ref(0)
const tableData = ref<AdminFileItem[]>([])

const typeLabelMap: Record<string, string> = {
  image: '图片',
  video: '视频',
  audio: '音频',
  doc: '文档',
  other: '其他',
}

const typeLabel = (t: string) => typeLabelMap[t] || t

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return (bytes / Math.pow(1024, i)).toFixed(1) + ' ' + units[i]
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getAdminFiles({
      page: page.value,
      size: size.value,
      keyword: keyword.value || undefined,
      fileType: fileType.value || undefined,
    })
    if (res.code === 200) {
      tableData.value = res.data.list
      total.value = res.data.total
    }
  } finally {
    loading.value = false
  }
}

const search = () => {
  page.value = 1
  fetchData()
}

const handleDelete = async (row: AdminFileItem) => {
  try {
    const res = await deleteAdminFile(row.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      fetchData()
    } else {
      ElMessage.error(res.message)
    }
  } catch (e: any) {
    ElMessage.error(e?.message || '删除失败')
  }
}

onMounted(fetchData)
</script>

<style scoped>
.admin-files {
  max-width: 1400px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
}

.search-bar {
  display: flex;
  gap: 12px;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>

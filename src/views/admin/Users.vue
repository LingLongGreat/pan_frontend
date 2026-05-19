<template>
  <div class="admin-users">
    <div class="page-header">
      <h2>用户管理</h2>
      <el-input
        v-model="keyword"
        placeholder="搜索用户名或邮箱"
        clearable
        style="width: 260px"
        @clear="search"
        @keyup.enter="search"
      >
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
    </div>

    <el-card shadow="never">
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="username" label="用户名" min-width="100" />
        <el-table-column prop="nickname" label="昵称" min-width="100" />
        <el-table-column prop="email" label="邮箱" min-width="160" />
        <el-table-column prop="role" label="角色" width="80">
          <template #default="{ row }">
            <el-tag :type="row.role === 'ADMIN' ? 'danger' : 'info'" size="small">
              {{ row.role === 'ADMIN' ? '管理员' : '用户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="存储用量" min-width="160">
          <template #default="{ row }">
            <div class="storage-cell">
              <span>{{ formatSize(row.storageUsed) }} / {{ formatSize(row.storageLimit) }}</span>
              <el-progress
                :percentage="row.storageLimit > 0 ? Math.round(row.storageUsed / row.storageLimit * 100) : 0"
                :stroke-width="4"
                :show-text="false"
                style="margin-top: 4px"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="注册时间" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              size="small"
              :type="row.status === 1 ? 'warning' : 'success'"
              @click="toggleStatus(row)"
            >
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button size="small" type="primary" @click="showQuotaDialog(row)">
              配额
            </el-button>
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

    <!-- 配额调整弹窗 -->
    <el-dialog v-model="quotaDialogVisible" title="调整存储配额" width="400px">
      <el-form :model="quotaForm" label-width="100px">
        <el-form-item label="当前用户">
          <span>{{ quotaTarget?.username }} ({{ quotaTarget?.nickname }})</span>
        </el-form-item>
        <el-form-item label="已用空间">
          <span>{{ formatSize(quotaTarget?.storageUsed || 0) }}</span>
        </el-form-item>
        <el-form-item label="新配额(GB)">
          <el-input-number v-model="quotaForm.storageLimitGB" :min="1" :max="10240" :step="1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="quotaDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveQuota">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getAdminUsers, updateUserStatus, updateUserStorage, type AdminUserItem } from '@/api/admin'

const loading = ref(false)
const keyword = ref('')
const page = ref(1)
const size = ref(20)
const total = ref(0)
const tableData = ref<AdminUserItem[]>([])

const quotaDialogVisible = ref(false)
const quotaTarget = ref<AdminUserItem | null>(null)
const quotaForm = ref({ storageLimitGB: 10 })

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return (bytes / Math.pow(1024, i)).toFixed(1) + ' ' + units[i]
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getAdminUsers({
      page: page.value,
      size: size.value,
      keyword: keyword.value || undefined,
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

const toggleStatus = async (row: AdminUserItem) => {
  const action = row.status === 1 ? '禁用' : '启用'
  try {
    await ElMessageBox.confirm(`确定要${action}用户「${row.username}」吗？`, '提示', { type: 'warning' })
  } catch {
    return
  }
  try {
    const newStatus = row.status === 1 ? 0 : 1
    const res = await updateUserStatus(row.id, newStatus)
    if (res.code === 200) {
      ElMessage.success(`${action}成功`)
      fetchData()
    } else {
      ElMessage.error(res.message)
    }
  } catch (e: any) {
    ElMessage.error(e?.message || `${action}失败`)
  }
}

const showQuotaDialog = (row: AdminUserItem) => {
  quotaTarget.value = row
  quotaForm.value.storageLimitGB = Math.ceil(row.storageLimit / (1024 * 1024 * 1024))
  quotaDialogVisible.value = true
}

const saveQuota = async () => {
  if (!quotaTarget.value) return
  const newLimit = quotaForm.value.storageLimitGB * 1024 * 1024 * 1024
  try {
    const res = await updateUserStorage(quotaTarget.value.id, newLimit)
    if (res.code === 200) {
      ElMessage.success('配额更新成功')
      quotaDialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(res.message)
    }
  } catch (e: any) {
    ElMessage.error(e?.message || '更新失败')
  }
}

onMounted(fetchData)
</script>

<style scoped>
.admin-users {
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

.storage-cell {
  display: flex;
  flex-direction: column;
  font-size: 13px;
  color: #475569;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>

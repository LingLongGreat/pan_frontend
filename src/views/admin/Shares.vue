<template>
  <div class="admin-shares">
    <div class="page-header">
      <h2>分享管理</h2>
      <el-input
        v-model="keyword"
        placeholder="搜索创建者用户名"
        clearable
        style="width: 220px"
        @clear="search"
        @keyup.enter="search"
      >
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
    </div>

    <el-card shadow="never">
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="shareCode" label="分享码" width="140" show-overflow-tooltip />
        <el-table-column prop="ownerUsername" label="创建者" width="120" />
        <el-table-column prop="fileCount" label="文件数" width="80" align="center" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '有效' : '已失效' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="过期时间" width="160">
          <template #default="{ row }">
            {{ row.expireTime || '永不过期' }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-popconfirm
              title="确定撤销该分享？"
              confirm-button-text="撤销"
              cancel-button-text="取消"
              confirm-button-type="danger"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button size="small" type="danger" link>撤销</el-button>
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
import { getAdminShares, deleteAdminShare, type AdminShareItem } from '@/api/admin'

const loading = ref(false)
const keyword = ref('')
const page = ref(1)
const size = ref(20)
const total = ref(0)
const tableData = ref<AdminShareItem[]>([])

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getAdminShares({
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

const handleDelete = async (row: AdminShareItem) => {
  try {
    const res = await deleteAdminShare(row.id)
    if (res.code === 200) {
      ElMessage.success('撤销成功')
      fetchData()
    } else {
      ElMessage.error(res.message)
    }
  } catch (e: any) {
    ElMessage.error(e?.message || '撤销失败')
  }
}

onMounted(fetchData)
</script>

<style scoped>
.admin-shares {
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

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>

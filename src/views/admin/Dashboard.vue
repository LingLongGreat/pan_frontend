<template>
  <div class="admin-dashboard" v-loading="loading">
    <!-- 系统概览 -->
    <div class="section-header">
      <h2 class="section-title">系统概览</h2>
    </div>
    <div class="stat-cards">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #eef2ff; color: #6366f1">
          <el-icon :size="24"><User /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.totalUsers }}</div>
          <div class="stat-label">总用户数</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #ecfdf5; color: #10b981">
          <el-icon :size="24"><UserFilled /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.activeUsers }}</div>
          <div class="stat-label">活跃用户</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #fef2f2; color: #ef4444">
          <el-icon :size="24"><WarningFilled /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.disabledUsers }}</div>
          <div class="stat-label">禁用用户</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #f0f9ff; color: #0ea5e9">
          <el-icon :size="24"><Files /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.totalFiles }}</div>
          <div class="stat-label">文件总数</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #fdf4ff; color: #a855f7">
          <el-icon :size="24"><Coin /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ formatSize(stats.totalStorageUsed) }}</div>
          <div class="stat-label">存储用量</div>
        </div>
      </el-card>
    </div>

    <!-- 分享概览 -->
    <div class="section-header">
      <h2 class="section-title">分享数据</h2>
    </div>
    <div class="stat-cards share-stats">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #fff7ed; color: #f97316">
          <el-icon :size="24"><Share /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ chartData.shareStats?.totalShares ?? 0 }}</div>
          <div class="stat-label">分享总数</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #ecfdf5; color: #10b981">
          <el-icon :size="24"><Link /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ chartData.shareStats?.activeShares ?? 0 }}</div>
          <div class="stat-label">有效分享</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #eff6ff; color: #3b82f6">
          <el-icon :size="24"><View /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ formatCount(chartData.shareStats?.totalViews ?? 0) }}</div>
          <div class="stat-label">累计浏览</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #fdf2f8; color: #ec4899">
          <el-icon :size="24"><Download /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ formatCount(chartData.shareStats?.totalDownloads ?? 0) }}</div>
          <div class="stat-label">累计下载</div>
        </div>
      </el-card>
    </div>

    <!-- 登录活跃度 -->
    <div class="section-header">
      <h2 class="section-title">登录活跃度</h2>
    </div>
    <div class="stat-cards login-activity">
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #eef2ff; color: #6366f1">
          <el-icon :size="24"><Sunny /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ chartData.loginActivity?.today ?? 0 }}</div>
          <div class="stat-label">今日登录</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #ecfdf5; color: #10b981">
          <el-icon :size="24"><Calendar /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ chartData.loginActivity?.thisWeek ?? 0 }}</div>
          <div class="stat-label">近7日登录</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #f0f9ff; color: #0ea5e9">
          <el-icon :size="24"><Clock /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ chartData.loginActivity?.thisMonth ?? 0 }}</div>
          <div class="stat-label">本月登录</div>
        </div>
      </el-card>
      <el-card class="stat-card" shadow="hover">
        <div class="stat-icon" style="background: #f8fafc; color: #94a3b8">
          <el-icon :size="24"><Remove /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ chartData.loginActivity?.older ?? 0 }}</div>
          <div class="stat-label">超过1个月未登录</div>
        </div>
      </el-card>
    </div>

    <!-- 图表行1: 文件类型 + 存储用量 -->
    <div class="chart-row">
      <el-card class="chart-card" shadow="hover">
        <template #header><span class="chart-title">文件类型分布</span></template>
        <v-chart :option="fileTypeOption" style="height: 340px" autoresize />
      </el-card>
      <el-card class="chart-card" shadow="hover">
        <template #header><span class="chart-title">用户存储用量 Top 10</span></template>
        <v-chart :option="storageTopOption" style="height: 340px" autoresize />
      </el-card>
    </div>

    <!-- 图表行2: 注册趋势 + 上传趋势 -->
    <div class="chart-row">
      <el-card class="chart-card" shadow="hover">
        <template #header><span class="chart-title">用户注册趋势</span></template>
        <v-chart :option="userRegOption" style="height: 300px" autoresize />
      </el-card>
      <el-card class="chart-card" shadow="hover">
        <template #header><span class="chart-title">文件上传趋势</span></template>
        <v-chart :option="fileUploadOption" style="height: 300px" autoresize />
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { User, UserFilled, WarningFilled, Files, Coin, Share, Link, View, Download, Sunny, Calendar, Clock, Remove } from '@element-plus/icons-vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { PieChart, BarChart, LineChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { getAdminStats, getAdminChartData, type AdminStats, type AdminChartData } from '@/api/admin'

use([PieChart, BarChart, LineChart, TitleComponent, TooltipComponent, LegendComponent, GridComponent, CanvasRenderer])

const loading = ref(false)
const stats = ref<AdminStats>({ totalUsers: 0, activeUsers: 0, disabledUsers: 0, totalFiles: 0, totalStorageUsed: 0 })
const chartData = ref<AdminChartData>({
  fileTypeStats: [],
  storageTopUsers: [],
  shareStats: { totalShares: 0, activeShares: 0, totalViews: 0, totalDownloads: 0 },
  userRegTrend: [],
  fileUploadTrend: [],
  loginActivity: { today: 0, thisWeek: 0, thisMonth: 0, older: 0 },
})

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return (bytes / Math.pow(1024, i)).toFixed(1) + ' ' + units[i]
}

const formatCount = (n: number) => {
  if (n < 1000) return String(n)
  if (n < 1000000) return (n / 1000).toFixed(1) + 'K'
  return (n / 1000000).toFixed(1) + 'M'
}

// 文件类型饼图
const fileTypeOption = computed(() => ({
  tooltip: { trigger: 'item' as const, formatter: (p: any) => `${p.name}: ${p.value} 个 (${p.percent}%)` },
  legend: { bottom: 0 },
  series: [{
    type: 'pie', radius: ['45%', '75%'], center: ['50%', '48%'],
    avoidLabelOverlap: false, label: { show: false },
    emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' as const } },
    data: chartData.value.fileTypeStats.map(item => ({ name: item.label, value: item.count })),
  }],
}))

// 存储用量柱状图
const storageTopOption = computed(() => ({
  tooltip: {
    trigger: 'axis' as const, axisPointer: { type: 'shadow' as const },
    formatter: (p: any[]) => `${p[0].name}<br/>存储用量: ${formatSize(p[0].value)}`,
  },
  grid: { left: 100, right: 30, top: 10, bottom: 20 },
  xAxis: { type: 'value' as const, axisLabel: { formatter: (v: number) => formatSize(v) } },
  yAxis: {
    type: 'category' as const,
    data: chartData.value.storageTopUsers.map(u => u.username),
    inverse: true,
    axisLabel: { width: 80, overflow: 'truncate' as const },
  },
  series: [{
    type: 'bar', data: chartData.value.storageTopUsers.map(u => u.storageUsed),
    itemStyle: { color: '#6366f1', borderRadius: [0, 4, 4, 0] },
  }],
}))

// 注册趋势折线图
const userRegOption = computed(() => ({
  tooltip: { trigger: 'axis' as const },
  grid: { left: 50, right: 20, top: 20, bottom: 30 },
  xAxis: {
    type: 'category' as const,
    data: chartData.value.userRegTrend.map(d => d.month),
    axisLabel: { rotate: 45, fontSize: 11 },
  },
  yAxis: { type: 'value' as const, minInterval: 1 },
  series: [{
    type: 'line', name: '注册人数',
    data: chartData.value.userRegTrend.map(d => d.count),
    smooth: true, symbol: 'circle', symbolSize: 6,
    itemStyle: { color: '#6366f1' },
    areaStyle: { color: 'rgba(99,102,241,0.08)' },
  }],
}))

// 上传趋势折线图（双线：文件数 + 容量）
const fileUploadOption = computed(() => ({
  tooltip: {
    trigger: 'axis' as const,
    formatter: (p: any[]) => `${p[0].axisValue}<br/>文件数: ${p[0].value}<br/>容量: ${formatSize(p[1].value)}`,
  },
  legend: { data: ['文件数', '容量'], bottom: 0 },
  grid: { left: 50, right: 20, top: 20, bottom: 50 },
  xAxis: {
    type: 'category' as const,
    data: chartData.value.fileUploadTrend.map(d => d.month),
    axisLabel: { rotate: 45, fontSize: 11 },
  },
  yAxis: [
    { type: 'value' as const, name: '文件数', minInterval: 1 },
    { type: 'value' as const, name: '容量', axisLabel: { formatter: (v: number) => formatSize(v) } },
  ],
  series: [
    {
      type: 'line', name: '文件数', yAxisIndex: 0,
      data: chartData.value.fileUploadTrend.map(d => d.count),
      smooth: true, symbol: 'circle', symbolSize: 6,
      itemStyle: { color: '#10b981' },
    },
    {
      type: 'line', name: '容量', yAxisIndex: 1,
      data: chartData.value.fileUploadTrend.map(d => d.totalSize),
      smooth: true, symbol: 'diamond', symbolSize: 6,
      itemStyle: { color: '#f59e0b' },
    },
  ],
}))

onMounted(async () => {
  loading.value = true
  try {
    const [statsRes, chartRes] = await Promise.all([getAdminStats(), getAdminChartData()])
    if (statsRes.code === 200) stats.value = statsRes.data
    if (chartRes.code === 200) chartData.value = chartRes.data
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.admin-dashboard { max-width: 1400px; }

.section-header {
  margin: 16px 0px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
  padding-left: 4px;
  border-left: 3px solid #6366f1;
  line-height: 1;
}

.stat-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}
.share-stats, .login-activity { margin-top: 20px; }

.stat-card {
  :deep(.el-card__body) { display: flex; align-items: center; gap: 16px; padding: 24px; }
}

.stat-icon {
  width: 48px; height: 48px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.stat-value { font-size: 28px; font-weight: 700; color: #1e293b; line-height: 1.2; }
.stat-label { font-size: 14px; color: #94a3b8; margin-top: 4px; }

.chart-row {
  display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 24px;
}
.chart-title { font-size: 16px; font-weight: 600; color: #1e293b; }

@media (max-width: 768px) {
  .chart-row { grid-template-columns: 1fr; }
  .stat-cards { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
}
</style>

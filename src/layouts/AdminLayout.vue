<template>
  <div class="admin-layout-wrapper">
    <el-container>
      <el-aside width="220px" class="admin-sidebar">
        <div class="sidebar-logo">
          <span class="logo-text">CloudPan</span>
          <el-tag size="small" type="danger">管理端</el-tag>
        </div>

        <el-menu
          :default-active="$route.path"
          router
          class="sidebar-menu"
        >
          <el-menu-item index="/admin/dashboard">
            <el-icon><Monitor /></el-icon>
            <span>控制台</span>
          </el-menu-item>
          <el-menu-item index="/admin/users">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/files">
            <el-icon><FolderOpened /></el-icon>
            <span>文件管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/shares">
            <el-icon><Share /></el-icon>
            <span>分享管理</span>
          </el-menu-item>

          <div class="menu-divider"></div>

          <el-menu-item index="/dashboard" class="back-entry" @click="goBack">
            <el-icon><Back /></el-icon>
            <span>返回用户端</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-container class="admin-main-container">
        <el-header class="top-header">
          <div class="header-left">
            <h3>{{ pageTitle }}</h3>
          </div>
          <div class="header-right">
            <el-dropdown trigger="click" @command="handleCommand">
              <div class="user-info">
                <el-avatar :size="32">
                  {{ userStore.user?.nickname?.charAt(0)?.toUpperCase() || userStore.user?.username?.charAt(0)?.toUpperCase() }}
                </el-avatar>
                <span class="user-name">{{ userStore.user?.nickname || userStore.user?.username }}</span>
                <el-icon><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="back">
                    <el-icon><Back /></el-icon>返回用户端
                  </el-dropdown-item>
                  <el-dropdown-item divided command="logout">
                    <el-icon><SwitchButton /></el-icon>退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <el-main class="admin-main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Monitor, User, FolderOpened, Share, Back, ArrowDown, SwitchButton } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const pageTitleMap: Record<string, string> = {
  '/admin/dashboard': '控制台',
  '/admin/users': '用户管理',
  '/admin/files': '文件管理',
  '/admin/shares': '分享管理',
}

const pageTitle = computed(() => pageTitleMap[route.path] || '管理后台')

const goBack = () => {
  router.push('/dashboard')
}

const handleCommand = (command: string) => {
  if (command === 'back') {
    router.push('/dashboard')
  } else if (command === 'logout') {
    userStore.logout()
  }
}
</script>

<style scoped>
.admin-layout-wrapper {
  height: 100vh;
  overflow: hidden;
}

.admin-layout-wrapper :deep(.el-container) {
  height: 100%;
}

.admin-sidebar {
  background: linear-gradient(180deg, #7b1f1f 0%, #991b1b 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 20px 20px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #f1f5f9;
  letter-spacing: 1px;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  background: transparent;
  padding: 8px;
  overflow-y: auto;
}

.sidebar-menu :deep(.el-menu-item) {
  color: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  margin-bottom: 2px;
  height: 44px;
  line-height: 44px;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
}

.menu-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.12);
  margin: 8px 12px;
}

.back-entry {
  color: rgba(255, 255, 255, 0.5) !important;
}

.back-entry:hover {
  color: #fff !important;
}

.admin-main-container {
  background: #f0f2f5;
}

.top-header {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  z-index: 10;
}

.header-left h3 {
  font-size: 17px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 8px;
}

.user-info:hover {
  background: #f1f5f9;
}

.user-avatar {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: white;
  font-size: 14px;
}

.user-name {
  font-size: 14px;
  color: #334155;
}

.admin-main-content {
  padding: 20px;
  overflow-y: auto;
  background: #f0f2f5;
}
</style>

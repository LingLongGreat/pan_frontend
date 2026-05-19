<template>
  <div class="layout-wrapper">
    <el-container>
      <!-- 左侧导航 -->
      <el-aside width="220px" class="sidebar">
        <div class="sidebar-logo">
          <div class="logo-icon">
<!--            <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">-->
<!--              <rect width="36" height="36" rx="8" fill="rgba(255,255,255,0.15)" />-->
<!--              <path d="M10 13L18 9L26 13V23L18 27L10 23V13Z" fill="white" />-->
<!--            </svg>-->
<!--            <?xml version="1.0" encoding="UTF-8"?>-->
<!--            <svg xmlns="http://www.w3.org/2000/svg" width="4096" height="4096" viewBox="0 0 2048 2048">-->
<!--              <path fill="#1280cf" fill-rule="evenodd" d="M1358.0,1243.5 L934.0,1243.5 L910.0,1239.5 L889.5,1224.0 L879.5,1198.0 L883.5,1172.0 L908.5,1113.0 L964.5,1019.0 L1011.0,973.5 L1042.0,957.5 L1081.0,947.5 L1099.5,926.0 L1101.5,908.0 L1093.5,890.0 L1081.0,878.5 L1053.0,869.5 L1025.0,872.5 L999.0,884.5 L943.5,936.0 L876.5,1039.0 L807.5,1178.0 L779.0,1214.5 L750.0,1232.5 L708.0,1243.5 L653.0,1240.5 L606.0,1227.5 L543.0,1193.5 L502.0,1157.5 L467.5,1111.0 L451.5,1080.0 L437.5,1032.0 L433.5,999.0 L436.5,928.0 L449.5,882.0 L467.5,844.0 L488.5,814.0 L546.0,758.5 L611.0,725.5 L665.0,715.5 L696.5,651.0 L737.5,592.0 L782.0,548.5 L852.0,501.5 L911.0,477.5 L992.0,461.5 L1079.0,463.5 L1166.0,485.5 L1242.0,525.5 L1310.5,585.0 L1351.5,642.0 L1379.0,700.5 L1419.0,707.5 L1453.0,719.5 L1484.0,735.5 L1525.0,765.5 L1571.5,821.0 L1591.5,858.0 L1604.5,895.0 L1614.5,960.0 L1609.5,1026.0 L1593.5,1080.0 L1558.5,1139.0 L1522.0,1178.5 L1470.0,1213.5 L1417.0,1234.5 L1358.0,1243.5 Z M1362.5,1169.0 L1407.0,1159.5 L1452.0,1136.5 L1487.5,1106.0 L1509.5,1076.0 L1529.5,1034.0 L1538.5,991.0 L1537.5,939.0 L1528.5,903.0 L1492.5,840.0 L1453.0,804.5 L1404.0,780.5 L1347.0,771.5 L1326.0,759.5 L1283.5,675.0 L1229.0,610.5 L1169.0,569.5 L1111.0,547.5 L1045.0,536.5 L979.0,539.5 L919.0,555.5 L860.0,585.5 L829.0,608.5 L783.5,656.0 L755.5,701.0 L725.5,772.0 L704.0,787.5 L633.0,799.5 L584.0,826.5 L559.5,848.0 L538.5,875.0 L512.5,936.0 L509.5,993.0 L513.5,1020.0 L531.5,1067.0 L553.5,1099.0 L594.0,1135.5 L628.0,1154.5 L677.0,1167.5 L712.0,1164.5 L730.0,1154.5 L745.5,1137.0 L797.5,1030.0 L856.5,930.0 L880.5,897.0 L932.0,841.5 L969.0,816.5 L1006.0,801.5 L1038.0,796.5 L1087.0,801.5 L1132.0,824.5 L1159.5,856.0 L1174.5,898.0 L1171.5,947.0 L1156.5,977.0 L1135.0,1000.5 L1108.0,1015.5 L1059.0,1031.5 L1031.5,1054.0 L994.5,1109.0 L966.5,1169.0 L1362.5,1169.0 Z M1343.0,1112.5 L1081.5,1111.0 L1092.5,1093.0 L1126.0,1059.5 L1164.0,1041.5 L1214.0,1037.5 L1342.0,1038.5 L1367.0,1031.5 L1391.5,1011.0 L1402.5,991.0 L1406.5,972.0 L1401.5,942.0 L1377.0,912.5 L1353.0,903.5 L1301.0,897.5 L1270.0,884.5 L1243.0,864.5 L1213.5,830.0 L1176.5,748.0 L1145.0,711.5 L1105.0,685.5 L1063.0,671.5 L1016.0,668.5 L983.0,674.5 L946.0,689.5 L912.0,713.5 L879.5,752.0 L857.5,796.0 L840.0,807.5 L820.0,808.5 L806.0,803.5 L793.5,791.0 L790.5,766.0 L803.5,734.0 L836.5,685.0 L869.0,652.5 L915.0,621.5 L953.0,605.5 L1003.0,595.5 L1047.0,595.5 L1092.0,602.5 L1135.0,618.5 L1181.0,645.5 L1230.5,697.0 L1256.5,742.0 L1273.5,785.0 L1288.0,804.5 L1318.0,824.5 L1378.0,833.5 L1414.0,848.5 L1444.5,874.0 L1472.5,922.0 L1479.5,962.0 L1477.5,995.0 L1465.5,1032.0 L1453.5,1052.0 L1425.0,1082.5 L1402.0,1097.5 L1373.0,1108.5 L1343.0,1112.5 Z" />-->
<!--            </svg>-->
<!--            <?xml version="1.0" encoding="UTF-8"?>-->
            <svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048" viewBox="0 0 2048 2048">
              <path fill="#1280cf" fill-rule="evenodd" d="M1494.7,1644.6 L818.3,1644.6 L780.0,1638.2 L747.3,1613.5 L731.4,1572.0 L737.8,1530.5 L777.7,1436.4 L867.1,1286.4 L941.3,1212.2 L990.8,1186.6 L1053.0,1170.6 L1082.5,1136.3 L1085.7,1107.6 L1072.9,1078.9 L1053.0,1060.6 L1008.4,1046.3 L963.7,1051.1 L922.1,1070.2 L833.5,1152.4 L726.6,1316.7 L616.6,1538.4 L571.1,1596.6 L524.7,1625.3 L457.7,1644.6 L369.9,1639.8 L294.9,1619.1 L194.4,1564.9 L129.0,1507.5 L74.0,1433.3 L48.4,1383.8 L26.1,1307.2 L19.7,1254.6 L24.5,1141.3 L45.2,1067.9 L74.0,1007.3 L107.5,959.3 L196.8,870.0 L300.6,817.4 L386.8,801.4 L437.1,698.5 L502.5,604.4 L573.5,534.2 L685.3,459.2 L779.4,420.9 L908.6,395.3 L1047.4,397.7 L1186.1,432.8 L1307.4,496.6 L1416.6,591.5 L1482.0,682.5 L1526.7,776.6 L1590.5,787.8 L1644.7,807.0 L1694.2,832.5 L1759.6,880.5 L1833.0,969.8 L1864.9,1028.8 L1885.7,1087.8 L1901.6,1191.5 L1893.6,1296.8 L1868.1,1383.0 L1812.3,1477.1 L1754.0,1540.1 L1671.0,1595.9 L1586.4,1629.4 L1494.7,1644.6 Z M1501.9,1525.5 L1572.9,1510.4 L1644.7,1473.7 L1701.3,1425.0 L1736.4,1377.0 L1768.3,1310.0 L1782.6,1241.4 L1781.0,1158.4 L1766.7,1101.0 L1709.3,1000.5 L1646.3,943.9 L1568.2,905.6 L1477.3,891.3 L1443.8,872.1 L1376.0,737.4 L1289.0,634.5 L1193.3,569.1 L1100.8,534.0 L995.5,516.5 L890.2,521.3 L794.4,546.9 L700.3,594.8 L651.0,631.5 L578.4,707.3 L533.7,779.1 L485.8,892.4 L451.5,917.2 L338.2,936.3 L260.1,979.4 L221.0,1013.6 L187.5,1056.7 L146.0,1154.0 L141.2,1245.0 L147.6,1288.1 L176.3,1363.1 L211.4,1414.2 L276.0,1471.6 L330.2,1502.0 L408.3,1522.7 L464.1,1517.9 L492.8,1502.0 L517.6,1474.1 L600.6,1303.2 L694.7,1143.7 L733.0,1090.3 L815.2,1001.8 L874.2,962.0 L933.2,938.0 L984.3,930.0 L1062.4,938.0 L1133.4,974.7 L1177.3,1024.8 L1201.3,1091.0 L1196.5,1169.1 L1172.5,1216.3 L1138.2,1253.8 L1095.1,1277.8 L1016.9,1303.3 L973.1,1339.2 L914.0,1426.2 L869.3,1521.9 L1501.9,1525.5 Z M1470.8,1434.6 L1053.8,1432.2 L1071.3,1403.5 L1124.7,1350.1 L1185.3,1321.4 L1265.0,1315.0 L1469.2,1316.6 L1509.1,1305.4 L1548.2,1272.7 L1565.7,1240.8 L1572.1,1210.5 L1564.1,1162.5 L1525.0,1115.4 L1486.7,1101.0 L1403.7,1091.4 L1354.3,1070.6 L1311.2,1038.7 L1264.2,983.7 L1205.2,853.0 L1154.9,794.7 L1091.1,753.2 L1024.1,730.8 L949.1,726.0 L896.5,735.6 L837.5,759.6 L783.3,797.9 L731.4,859.3 L696.3,929.1 L668.4,947.5 L636.5,949.1 L614.2,941.1 L594.3,921.2 L589.5,881.3 L610.2,830.2 L662.8,752.1 L714.6,699.5 L788.0,650.2 L848.6,624.7 L928.4,608.7 L998.2,608.7 L1070.0,619.9 L1138.6,645.5 L1211.2,688.6 L1290.1,770.8 L1331.6,842.6 L1358.7,911.2 L1381.9,942.3 L1430.7,974.2 L1526.7,988.5 L1584.2,1012.5 L1632.9,1053.2 L1677.6,1129.8 L1688.8,1193.8 L1685.6,1246.4 L1666.5,1305.4 L1647.3,1337.3 L1601.9,1385.9 L1565.2,1409.9 L1518.9,1427.4 L1470.8,1434.6 Z" />
            </svg>
          </div>
          <span class="logo-text">CloudPan</span>
        </div>

        <el-menu
          :default-active="$route.path"
          router
          class="sidebar-menu"
        >
          <el-menu-item index="/dashboard">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/files">
            <el-icon><Files /></el-icon>
            <span>文件管理</span>
          </el-menu-item>
          <el-menu-item index="/share">
            <el-icon><Share /></el-icon>
            <span>我的分享</span>
          </el-menu-item>
          <el-menu-item index="/recycle">
            <el-icon><Delete /></el-icon>
            <span>回收站</span>
          </el-menu-item>

          <template v-if="userStore.isAdmin">
            <div class="menu-divider"></div>
            <el-menu-item index="/admin/dashboard" class="admin-entry">
              <el-icon><Setting /></el-icon>
              <span>管理后台</span>
            </el-menu-item>
          </template>

          <div class="menu-divider"></div>

          <el-menu-item index="/profile">
            <el-icon><User /></el-icon>
            <span>个人中心</span>
          </el-menu-item>
        </el-menu>

        <div class="sidebar-storage">
          <div class="storage-header">
            <el-icon size="14"><Coin /></el-icon>
            <span>存储空间</span>
          </div>
          <el-progress
            :percentage="storagePercent"
            :stroke-width="6"
            color="#60a5fa"
            :show-text="false"
          />
          <div class="storage-text">{{ storageUsedStr }} / {{ storageLimitStr }}</div>
        </div>
      </el-aside>

      <!-- 右侧主区域 -->
      <el-container class="main-container">
        <!-- 顶部栏 -->
        <el-header class="top-header">
          <div class="header-left">
            <h3>{{ pageTitle }}</h3>
          </div>
          <div class="header-right">
            <el-dropdown trigger="click" @command="handleCommand">
              <div class="user-info">
                <el-avatar v-if="avatarFullUrl" :size="32" :src="avatarFullUrl" class="user-avatar" />
                <el-avatar v-else :size="32" class="user-avatar">
                  {{ userStore.user?.nickname?.charAt(0)?.toUpperCase() || userStore.user?.username?.charAt(0)?.toUpperCase() }}
                </el-avatar>
                <span class="user-name">{{ userStore.user?.nickname || userStore.user?.username }}</span>
                <el-icon><ArrowDown /></el-icon>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">
                    <el-icon><User /></el-icon>个人中心
                  </el-dropdown-item>
                  <el-dropdown-item divided command="logout">
                    <el-icon><SwitchButton /></el-icon>退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <!-- 内容区 -->
        <el-main class="main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>

    <!-- 下载任务管理器 -->
    <DownloadTaskTrigger />
    
    <!-- 移动端底部导航 -->
    <div class="mobile-bottom-nav">
      <router-link to="/dashboard" class="nav-item">
        <el-icon><HomeFilled /></el-icon>
        <span>首页</span>
      </router-link>
      <router-link to="/files" class="nav-item">
        <el-icon><Files /></el-icon>
        <span>文件</span>
      </router-link>
      <router-link to="/share" class="nav-item">
        <el-icon><Share /></el-icon>
        <span>分享</span>
      </router-link>
      <router-link to="/recycle" class="nav-item">
        <el-icon><Delete /></el-icon>
        <span>回收站</span>
      </router-link>
      <router-link to="/profile" class="nav-item">
        <el-icon><User /></el-icon>
        <span>我的</span>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { HomeFilled, Files, Share, Delete, User, Coin, ArrowDown, SwitchButton, Setting } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import DownloadTaskTrigger from '@/components/DownloadTaskTrigger.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 头像 URL（加时间戳防缓存）
const avatarTs = ref(Date.now())
const avatarFullUrl = computed(() => {
  const base = userStore.avatarUrl
  if (!base) return ''
  const sep = base.includes('?') ? '&' : '?'
  return `${base}${sep}t=${avatarTs.value}`
})

// 存储信息 - 使用 store 共享数据
const storagePercent = computed(() => {
  if (userStore.storageInfo) {
    return Math.round(userStore.storageInfo.storagePercent)
  }
  if (userStore.user?.storagePercent) {
    return Math.round(userStore.user.storagePercent)
  }
  return 0
})

const storageUsedStr = computed(() => userStore.storageInfo?.storageUsedStr || userStore.user?.storageUsedStr || '0 B')
const storageLimitStr = computed(() => userStore.storageInfo?.storageLimitStr || userStore.user?.storageLimitStr || '10 GB')

const pageTitleMap: Record<string, string> = {
  '/dashboard': '首页',
  '/files': '文件管理',
  '/share': '我的分享',
  '/recycle': '回收站',
  '/profile': '个人中心',
}

const pageTitle = computed(() => pageTitleMap[route.path] || '首页')

const handleCommand = (command: string) => {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'logout') {
    userStore.logout()
  }
}

// 存储信息已通过 store 初始化获取，无需重复请求
// onMounted(async () => {
//   await userStore.fetchStorageInfo()
// })
</script>

<style scoped>
.layout-wrapper {
  height: 100vh;
  overflow: hidden;
}

.layout-wrapper :deep(.el-container) {
  height: 100%;
}

.sidebar {
  background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-right: none;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 20px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.logo-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
}

.logo-icon svg {
  width: 100%;
  height: 100%;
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
  color: #94a3b8;
  border-radius: 8px;
  margin-bottom: 2px;
  height: 44px;
  line-height: 44px;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background: rgba(59, 130, 246, 0.2);
  color: #60a5fa;
}

.sidebar-menu :deep(.el-menu-item .el-icon) {
  font-size: 18px;
}

.menu-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  margin: 8px 12px;
}

.sidebar-storage {
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.storage-header {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #94a3b8;
  font-size: 12px;
  margin-bottom: 8px;
}

.sidebar-storage :deep(.el-progress-bar__outer) {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 3px;
}

.storage-text {
  color: #64748b;
  font-size: 11px;
  margin-top: 6px;
}

.main-container {
  background: #f0f2f5;
}

.top-header {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  z-index: 10;
}

.header-left h3 {
  font-size: 17px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 8px;
  transition: background 0.2s;
}

.user-info:hover {
  background: #f1f5f9;
}

.user-avatar {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  font-size: 14px;
  font-weight: 600;
}

.user-name {
  font-size: 14px;
  color: #334155;
  font-weight: 500;
}

.main-content {
  padding: 20px;
  overflow-y: auto;
  background: #f0f2f5;
}

/* 平板适配 */
@media (max-width: 1024px) {
  .sidebar {
    width: 180px !important;
  }
  
  .logo-text {
    font-size: 18px;
  }
  
  .main-content {
    padding: 16px;
  }
}

/* 手机端适配 - 隐藏侧边栏，使用底部导航 */
@media (max-width: 768px) {
  .sidebar {
    display: none;
  }
  
  .layout-wrapper :deep(.el-container) {
    flex-direction: column;
  }
  
  .top-header {
    padding: 0 16px;
    height: 50px;
  }
  
  .header-left h3 {
    font-size: 16px;
  }
  
  .user-name {
    display: none;
  }
  
  .main-content {
    padding: 12px;
    padding-bottom: 70px; /* 为底部导航留出空间 */
  }
}

/* 小屏幕手机 */
@media (max-width: 480px) {
  .top-header {
    padding: 0 12px;
    height: 48px;
  }
  
  .header-left h3 {
    font-size: 15px;
  }
  
  .main-content {
    padding: 10px;
    padding-bottom: 65px;
  }
}

/* 移动端底部导航 */
.mobile-bottom-nav {
  display: none;
}

@media (max-width: 768px) {
  .mobile-bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: white;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);
    z-index: 1000;
    justify-content: space-around;
    align-items: center;
    padding-bottom: env(safe-area-inset-bottom); /* iPhone X 安全区域 */
  }
  
  .nav-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    text-decoration: none;
    color: #909399;
    transition: all 0.2s;
    -webkit-tap-highlight-color: transparent;
  }
  
  .nav-item .el-icon {
    font-size: 22px;
  }
  
  .nav-item span {
    font-size: 11px;
  }
  
  .nav-item.router-link-active {
    color: #409EFF;
  }
  
  .nav-item:active {
    opacity: 0.7;
  }
}

/* 小屏幕手机底部导航优化 */
@media (max-width: 480px) {
  .mobile-bottom-nav {
    height: 55px;
  }
  
  .nav-item .el-icon {
    font-size: 20px;
  }
  
  .nav-item span {
    font-size: 10px;
  }
}
</style>

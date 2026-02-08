<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Expand,
  Fold,
  User,
  Setting,
  SwitchButton,
  Bell,
  School
} from '@element-plus/icons-vue'
import Slider from './Slider.vue'
import LogoutConfirm from '@/components/LogoutConfirm.vue'

const router = useRouter()
const isCollapse = ref(false)
const logoutVisible = ref(false)

// 切换侧边栏折叠状态
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 处理下拉菜单命令
const handleCommand = (command: string) => {
  if (command === 'logout') {
    handleLogout()
  } else if (command === 'settings') {
    handleSettings()
  }
}

// 退出登录
const handleLogout = () => {
  logoutVisible.value = true
}

// 确认退出
const confirmLogout = () => {
  ElMessage.success('退出成功')
  router.push('/login')
}

// 个人设置
const handleSettings = () => {
  ElMessage.info('个人设置功能开发中...')
}

// 通知
const handleNotification = () => {
  ElMessage.info('暂无新通知')
}
</script>

<template>
  <div class="common-layout">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-left">
        <el-icon class="collapse-icon" @click="toggleCollapse">
          <Fold v-if="!isCollapse" />
          <Expand v-else />
        </el-icon>
        <div class="logo">
          <el-icon class="logo-icon" :size="24" color="#409EFF">
            <School />
          </el-icon>
          <span class="logo-text">校园管理系统</span>
        </div>
      </div>

      <div class="header-right">
        <el-badge :value="3" class="notification-badge">
          <el-icon class="header-icon" @click="handleNotification">
            <Bell />
          </el-icon>
        </el-badge>

        <el-dropdown @command="handleCommand">
          <div class="user-info">
            <el-avatar :size="32" :icon="User" />
            <span class="username">管理员</span>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="settings">
                <el-icon><Setting /></el-icon>
                <span>个人设置</span>
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <el-icon><SwitchButton /></el-icon>
                <span>退出登录</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 主体容器 -->
    <div class="container">
      <div class="menu" :class="{ 'is-collapse': isCollapse }">
        <Slider :is-collapse="isCollapse" />
      </div>
      <div class="content">
        <router-view />
      </div>
    </div>

    <!-- 退出登录确认对话框 -->
    <LogoutConfirm
      v-model="logoutVisible"
      @confirm="confirmLogout"
    />
  </div>
</template>

<style lang="less" scoped>
.common-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;

  .header {
    height: 56px;
    background: #ffffff;
    border-bottom: 1px solid #e4e7ed;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 24px;
    position: relative;
    z-index: 1000;

    .header-left {
      display: flex;
      align-items: center;
      gap: 20px;

      .collapse-icon {
        font-size: 20px;
        color: #606266;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          color: #409eff;
        }
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 10px;
        user-select: none;

        .logo-icon {
          display: flex;
          align-items: center;
        }

        .logo-text {
          font-size: 18px;
          font-weight: 600;
          color: #303133;
          letter-spacing: 0.5px;
        }
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 20px;

      .notification-badge {
        cursor: pointer;

        .header-icon {
          font-size: 20px;
          color: #606266;
          transition: all 0.3s;

          &:hover {
            color: #409eff;
          }
        }
      }

      .user-info {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        padding: 6px 12px;
        border-radius: 4px;
        transition: all 0.3s;

        &:hover {
          background: #f5f7fa;
        }

        .username {
          color: #303133;
          font-size: 14px;
        }
      }
    }
  }

  .container {
    height: calc(100vh - 56px);
    display: flex;
    flex: 1;
    overflow: hidden;

    .menu {
      width: 220px;
      background: #ffffff;
      border-right: 1px solid #e4e7ed;
      transition: width 0.3s;
      overflow: hidden;

      &.is-collapse {
        width: 64px;
      }
    }

    .content {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      background: #f5f7fa;

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-thumb {
        background: #dcdfe6;
        border-radius: 3px;

        &:hover {
          background: #c0c4cc;
        }
      }
    }
  }
}
</style>


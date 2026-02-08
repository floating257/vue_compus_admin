<script lang="ts" setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  HomeFilled,
  User,
  ChatDotRound,
  DocumentChecked,
  Document,
  DataAnalysis
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

// 接收父组件传递的折叠状态
const props = defineProps<{
  isCollapse: boolean
}>()

// 菜单项配置
const menuItems = ref([
  {
    path: '/index',
    title: '首页',
    icon: HomeFilled
  },
  {
    path: '/student',
    title: '学生管理',
    icon: User
  },
  {
    path: '/forum',
    title: '论坛管理',
    icon: ChatDotRound
  },
  {
    path: '/vacate',
    title: '请假管理',
    icon: DocumentChecked
  },
  {
    path: '/survey',
    title: '问卷发布',
    icon: Document
  },
  {
    path: '/statistics',
    title: '数据统计',
    icon: DataAnalysis
  }
])

// 当前激活的菜单
const activeMenu = computed(() => route.path)

// 菜单点击事件
const handleMenuClick = (path: string) => {
  if (path === '/survey' || path === '/statistics') {
    // 未开发的功能提示
    return
  }
  router.push(path)
}
</script>

<template>
  <div class="slider">
    <el-menu
      :default-active="activeMenu"
      :collapse="isCollapse"
      :collapse-transition="false"
      class="el-menu-vertical"
    >
      <el-menu-item
        v-for="item in menuItems"
        :key="item.path"
        :index="item.path"
        @click="handleMenuClick(item.path)"
      >
        <el-icon>
          <component :is="item.icon" />
        </el-icon>
        <template #title>
          <span>{{ item.title }}</span>
        </template>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<style lang="less" scoped>
.slider {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;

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

  .el-menu-vertical {
    border-right: none;
    height: 100%;

    :deep(.el-menu-item) {
      height: 56px;
      line-height: 56px;
      font-size: 15px;
      transition: all 0.3s;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        width: 4px;
        height: 100%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        transform: scaleY(0);
        transition: transform 0.3s;
      }

      &:hover {
        background: linear-gradient(
          90deg,
          rgba(102, 126, 234, 0.1) 0%,
          rgba(118, 75, 162, 0.05) 100%
        );

        &::before {
          transform: scaleY(1);
        }
      }

      &.is-active {
        background: linear-gradient(
          90deg,
          rgba(102, 126, 234, 0.15) 0%,
          rgba(118, 75, 162, 0.08) 100%
        );
        color: #667eea;
        font-weight: 600;

        &::before {
          transform: scaleY(1);
        }

        .el-icon {
          color: #667eea;
          transform: scale(1.1);
        }
      }

      .el-icon {
        font-size: 20px;
        transition: all 0.3s;
      }
    }

    &.el-menu--collapse {
      :deep(.el-menu-item) {
        padding: 0 20px;
        justify-content: center;
      }
    }
  }
}
</style>

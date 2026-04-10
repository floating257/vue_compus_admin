<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { getDashboardStatisticsApi } from '@/api/dashboard'
import { 
  User, 
  Document, 
  ChatDotRound, 
  Calendar
} from '@element-plus/icons-vue'

// 统计数据
const statistics = ref({
  studentTotal: 0,
  questionnaireTotal: 0,
  activeQuestionnaireTotal: 0,
  forumTotal: 0,
  pendingForumTotal: 0,
  vacateTotal: 0,
  pendingVacateTotal: 0,
  recentStudentsTotal: 0
})

const loading = ref(false)

// 获取当前时间
const getCurrentTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 获取统计数据
const getStatistics = async () => {
  loading.value = true
  try {
    const res = await getDashboardStatisticsApi()
    console.log('统计数据:', res)
    if (res.code === 1000) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('获取统计数据失败', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  getStatistics()
})
</script>

<template>
  <div class="dashboard" v-loading="loading">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <h2>数据概览</h2>
      <p>{{ getCurrentTime() }}</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <!-- 学生总数 -->
      <div class="stat-card">
        <div class="stat-icon">
          <el-icon :size="40"><User /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.studentTotal }}</div>
          <div class="stat-label">学生总数</div>
          <div class="stat-extra">最近7天新增 {{ statistics.recentStudentsTotal || 0 }} 人</div>
        </div>
      </div>

      <!-- 问卷统计 -->
      <div class="stat-card">
        <div class="stat-icon">
          <el-icon :size="40"><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.questionnaireTotal }}</div>
          <div class="stat-label">问卷总数</div>
          <div class="stat-extra">进行中 {{ statistics.activeQuestionnaireTotal || 0 }} 份</div>
        </div>
      </div>

      <!-- 论坛统计 -->
      <div class="stat-card">
        <div class="stat-icon">
          <el-icon :size="40"><ChatDotRound /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.forumTotal }}</div>
          <div class="stat-label">论坛帖子</div>
          <div class="stat-extra">待审核 {{ statistics.pendingForumTotal || 0 }} 条</div>
        </div>
      </div>

      <!-- 请假统计 -->
      <div class="stat-card">
        <div class="stat-icon">
          <el-icon :size="40"><Calendar /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.vacateTotal }}</div>
          <div class="stat-label">请假申请</div>
          <div class="stat-extra">待审核 {{ statistics.pendingVacateTotal || 0 }} 条</div>
        </div>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="quick-actions">
      <h3>快捷入口</h3>
      <div class="actions-grid">
        <router-link to="/student" class="action-item">
          <el-icon :size="30"><User /></el-icon>
          <span>学生管理</span>
        </router-link>
        <router-link to="/questionnaire" class="action-item">
          <el-icon :size="30"><Document /></el-icon>
          <span>问卷管理</span>
        </router-link>
        <router-link to="/forum" class="action-item">
          <el-icon :size="30"><ChatDotRound /></el-icon>
          <span>论坛管理</span>
        </router-link>
        <router-link to="/vacate" class="action-item">
          <el-icon :size="30"><Calendar /></el-icon>
          <span>请假管理</span>
        </router-link>
      </div>
    </div>

    <!-- 提示信息 -->
    <div class="info-section" v-if="statistics.pendingForumTotal > 0 || statistics.pendingVacateTotal > 0">
      <el-alert
        v-if="statistics.pendingForumTotal > 0"
        title="待办提醒"
        :description="`您有 ${statistics.pendingForumTotal} 条论坛帖子待审核`"
        type="warning"
        :closable="false"
        show-icon
      />
      <el-alert
        v-if="statistics.pendingVacateTotal > 0"
        title="待办提醒"
        :description="`您有 ${statistics.pendingVacateTotal} 条请假申请待审核`"
        type="warning"
        :closable="false"
        show-icon
        style="margin-top: 15px"
      />
    </div>
  </div>
</template>

<style lang="less" scoped>
.dashboard {
  height: 100%;
  padding: 20px;
  overflow-y: auto;
  background-color: #f5f7fa;
}

.welcome-section {
  background: #fff;
  color: #303133;
  padding: 30px 40px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-left: 4px solid #409eff;

  h2 {
    font-size: 24px;
    font-weight: 600;
    margin: 0 0 8px 0;
  }

  p {
    font-size: 14px;
    margin: 0;
    color: #909399;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 25px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  }

  .stat-icon {
    width: 70px;
    height: 70px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f0f2f5;
    color: #606266;
  }

  .stat-content {
    flex: 1;

    .stat-value {
      font-size: 32px;
      font-weight: 700;
      color: #303133;
      line-height: 1;
      margin-bottom: 8px;
    }

    .stat-label {
      font-size: 15px;
      color: #606266;
      margin-bottom: 5px;
      font-weight: 500;
    }

    .stat-extra {
      font-size: 13px;
      color: #909399;
    }
  }
}

.quick-actions {
  background: #fff;
  border-radius: 8px;
  padding: 25px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

  h3 {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 20px 0;
  }

  .actions-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 15px;
  }

  .action-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 25px;
    background: #f5f7fa;
    border-radius: 8px;
    text-decoration: none;
    color: #606266;
    transition: all 0.3s;
    border: 1px solid #e4e7ed;

    &:hover {
      background: #409eff;
      color: #fff;
      border-color: #409eff;
      transform: translateY(-2px);
    }

    .el-icon {
      margin-bottom: 10px;
    }

    span {
      font-size: 14px;
      font-weight: 500;
    }
  }
}

.info-section {
  margin-bottom: 20px;
}
</style>

<template>
  <div class="comment-container">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="帖子ID">
          <el-input
            v-model="searchForm.forumId"
            placeholder="请输入帖子ID"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="table-header">
        <h3>评论列表</h3>
      </div>

      <el-table
        :data="commentList"
        style="width: 100%"
        v-loading="loading"
        border
      >
        <el-table-column prop="id" label="评论ID" width="80" align="center" />
        <el-table-column prop="forum_id" label="帖子ID" width="80" align="center" />
        <el-table-column label="用户信息" width="200">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :src="row.avatar" :size="40" />
              <div class="user-details">
                <div class="nickname">{{ row.nickname }}</div>
                <div class="user-id">ID: {{ row.user_id }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评论内容" min-width="300">
          <template #default="{ row }">
            <div class="comment-content">{{ row.content }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="评论时间" width="180" align="center" />
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
            <el-button
              type="primary"
              size="small"
              @click="handleViewForum(row.forum_id)"
            >
              查看帖子
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 删除确认对话框 -->
    <el-dialog
      v-model="deleteVisible"
      title="删除确认"
      width="400px"
      :append-to-body="true"
    >
      <div style="padding: 20px 0;">
        <el-icon style="color: #e6a23c; font-size: 24px; margin-right: 12px; vertical-align: middle;">
          <WarningFilled />
        </el-icon>
        <span style="font-size: 16px; vertical-align: middle;">
          确定要删除该评论吗？删除后将无法恢复。
        </span>
      </div>
      <template #footer>
        <el-button @click="deleteVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDelete">确定删除</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { WarningFilled } from '@element-plus/icons-vue'
import { getCommentListApi, deleteCommentAdminApi } from '@/api/forum'

// 搜索表单
const searchForm = reactive({
  forumId: ''
})

// 评论列表
const commentList = ref([])
const loading = ref(false)

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 删除确认对话框
const deleteVisible = ref(false)
const deleteRow = ref<any>(null)

// 获取评论列表
const getCommentList = async () => {
  if (!searchForm.forumId) {
    ElMessage.warning('请输入帖子ID')
    return
  }

  loading.value = true
  try {
    const res = await getCommentListApi({
      forumId: Number(searchForm.forumId),
      page: pagination.page,
      pageSize: pagination.pageSize
    })

    if (res.code === 1000) {
      commentList.value = res.data.list
      pagination.total = res.data.total
    } else {
      ElMessage.error(res.message || '获取评论列表失败')
    }
  } catch (error) {
    console.error('获取评论列表失败:', error)
    ElMessage.error('获取评论列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getCommentList()
}

// 重置
const handleReset = () => {
  searchForm.forumId = ''
  commentList.value = []
  pagination.page = 1
  pagination.total = 0
}

// 删除评论
const handleDelete = (row: any) => {
  deleteRow.value = row
  deleteVisible.value = true
}

// 确认删除
const confirmDelete = async () => {
  try {
    const res = await deleteCommentAdminApi({ commentId: deleteRow.value.id })
    if (res.code === 1000) {
      deleteVisible.value = false
      ElMessage.success('删除成功')
      getCommentList()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    console.error('删除评论失败:', error)
    ElMessage.error('删除失败')
  }
}

// 查看帖子
const handleViewForum = (forumId: number) => {
  // 这里可以跳转到帖子详情页或打开弹窗
  ElMessage.info(`查看帖子 ID: ${forumId}`)
}

// 分页大小改变
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  getCommentList()
}

// 当前页改变
const handleCurrentChange = (val: number) => {
  pagination.page = val
  getCommentList()
}

onMounted(() => {
  // 页面加载时不自动查询，需要用户输入帖子ID后点击查询
})
</script>

<style scoped lang="scss">
.comment-container {
  padding: 20px;

  .search-card {
    margin-bottom: 20px;

    .search-form {
      margin-bottom: 0;
    }
  }

  .table-card {
    .table-header {
      margin-bottom: 20px;

      h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 12px;

      .user-details {
        flex: 1;
        min-width: 0;

        .nickname {
          font-size: 14px;
          font-weight: 500;
          color: #303133;
          margin-bottom: 4px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .user-id {
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .comment-content {
      line-height: 1.6;
      color: #606266;
      word-break: break-all;
    }
  }
}

:deep(.el-pagination) {
  display: flex;
}
</style>


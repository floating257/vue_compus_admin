<script lang="ts" setup>
import { onMounted, reactive, ref, shallowRef } from 'vue'
import { Search, RefreshRight } from '@element-plus/icons-vue'
import { getForumListApi, auditForumApi, deleteForumApi, getCommentListApi, deleteCommentAdminApi } from '@/api/forum'
import { ElMessage, ElMessageBox } from 'element-plus'
import DeleteConfirm from '@/components/DeleteConfirm.vue'

// 搜索表单
const searchForm = reactive({
  tags: undefined as number | undefined,
  auditStatus: undefined as number | undefined
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = shallowRef([])
const loading = ref(false)

// 详情对话框
const detailVisible = ref(false)
const detailData = ref<any>({})

// 评论列表
const commentList = ref<any[]>([])
const commentLoading = ref(false)

// 审核对话框
const auditVisible = ref(false)
const auditForm = reactive({
  id: 0,
  nickname: '',
  status: 1,
  remark: ''
})

// 删除确认对话框
const deleteVisible = ref(false)
const deleteMessage = ref('')
const deleteRow = ref<any>(null)

// 删除评论确认对话框
const deleteCommentVisible = ref(false)
const deleteCommentData = ref<any>(null)

// 获取论坛列表
const getForumList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      isAdmin: true  // 管理员请求
    }
    
    // 只添加有值的搜索条件
    if (searchForm.tags !== undefined) params.tags = searchForm.tags
    if (searchForm.auditStatus !== undefined) params.auditStatus = searchForm.auditStatus
    
    const res = await getForumListApi(params)
    if (res.code === 1000) {
      tableData.value = res.data.list || []
      pagination.total = res.data.total || 0
    }
  } catch (error) {
    console.error('获取论坛列表失败', error)
    ElMessage.error('获取论坛列表失败')
  } finally {
    loading.value = false
  }
}

// 获取评论列表
const getCommentList = async (forumId: number) => {
  commentLoading.value = true
  try {
    const res = await getCommentListApi({ forumId, page: 1, pageSize: 100 })
    if (res.code === 1000) {
      commentList.value = res.data.list || []
    }
  } catch (error) {
    console.error('获取评论列表失败', error)
    ElMessage.error('获取评论列表失败')
  } finally {
    commentLoading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getForumList()
}

// 重置
const handleReset = () => {
  searchForm.tags = undefined
  searchForm.auditStatus = undefined
  pagination.page = 1
  getForumList()
}

// 查看详情
const handleDetail = async (row: any) => {
  detailData.value = { ...row }
  detailVisible.value = true
  // 加载评论列表
  await getCommentList(row.id)
}

// 删除评论
const handleDeleteComment = (comment: any) => {
  deleteCommentData.value = comment
  deleteCommentVisible.value = true
}

// 确认删除评论
const confirmDeleteComment = async () => {
  try {
    const res = await deleteCommentAdminApi({ 
      commentId: deleteCommentData.value.id,
      userId: deleteCommentData.value.user_id 
    })
    if (res.code === 1000) {
      deleteCommentVisible.value = false
      ElMessage.success('删除成功')
      // 刷新评论列表
      await getCommentList(detailData.value.id)
      // 更新帖子的评论数
      detailData.value.comment_count = (detailData.value.comment_count || 0) - 1
      // 刷新论坛列表
      getForumList()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    console.error('删除评论失败', error)
    ElMessage.error('删除失败')
  }
}

// 审核
const handleAudit = (row: any, status: number) => {
  auditForm.id = row.id
  auditForm.nickname = row.nickname
  auditForm.status = status
  auditForm.remark = ''
  auditVisible.value = true
}

// 确认审核
const confirmAudit = async () => {
  try {
    const data = {
      forumId: auditForm.id,
      auditStatus: auditForm.status,
      auditAdminId: 1,  // 管理员ID，可以从用户信息中获取
      auditReason: auditForm.remark
    }
    const res = await auditForumApi(data)
    if (res.code === 1000) {
      auditVisible.value = false
      ElMessage({
        message: auditForm.status === 1 ? '审核通过成功！' : '审核拒绝成功！',
        type: 'success',
        duration: 3000,
        showClose: true
      })
      getForumList()
    } else {
      ElMessage.error(res.message || '审核失败')
    }
  } catch (error) {
    console.error('审核失败', error)
    ElMessage.error('审核失败')
  }
}

// 删除
const handleDelete = (row: any) => {
  deleteRow.value = row
  deleteMessage.value = `确定要删除发布人"${row.nickname}"的这条帖子吗？删除后将无法恢复。`
  deleteVisible.value = true
}

// 确认删除
const confirmDelete = async () => {
  try {
    const res = await deleteForumApi({ forumId: deleteRow.value.id })
    if (res.code === 1000) {
      ElMessage.success('删除成功')
      getForumList()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    console.error('删除失败', error)
    ElMessage.error('删除失败')
  }
}

// 分页
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  pagination.page = 1
  getForumList()
}

const handleCurrentChange = (val: number) => {
  pagination.page = val
  getForumList()
}

// 格式化图片URL
const formatImageUrl = (images: string | any[]) => {
  if (!images) return []
  
  try {
    // 如果已经是数组，直接使用
    let imageArray = Array.isArray(images) ? images : JSON.parse(images)
    
    return imageArray.map((img: string) => {
      // 如果已经是完整URL，直接返回
      if (img.startsWith('http')) return img
      // 否则拼接baseURL
      return `http://localhost:8080${img}`
    })
  } catch (error) {
    console.error('图片格式化失败:', error)
    return []
  }
}

// 格式化标签
const formatTag = (tag: number) => {
  const tagMap: Record<number, string> = {
    0: '全部',
    1: '技术',
    2: '求助',
    3: '交易'
  }
  return tagMap[tag] || '未知'
}

// 格式化审核状态
const formatAuditStatus = (status: number) => {
  const statusMap: Record<number, string> = {
    0: '待审核',
    1: '已通过',
    2: '已拒绝'
  }
  return statusMap[status] || '未知'
}

onMounted(() => {
  getForumList()
})
</script>

<template>
  <div class="home">
    <!-- 头部搜索 -->
    <div class="nav">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-select
            v-model="searchForm.tags"
            placeholder="标签"
            clearable
            style="width: 160px"
          >
            <el-option label="全部" :value="0" />
            <el-option label="求助" :value="1" />
            <el-option label="技术" :value="2" />
            <el-option label="考试" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select
            v-model="searchForm.auditStatus"
            placeholder="审核状态"
            clearable
            style="width: 160px"
          >
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已拒绝" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="RefreshRight" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 表格主体 -->
    <div class="main">
      <div class="header">
        <div class="title">论坛管理</div>
      </div>
      <div class="table">
        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column property="nickname" label="发布人" width="120" />
          <el-table-column property="content" label="发布内容" min-width="250" show-overflow-tooltip />
          <el-table-column property="images" label="发布图片" width="120" align="center">
            <template #default="scope">
              <el-image
                v-if="scope.row.images && formatImageUrl(scope.row.images).length > 0"
                style="width: 60px; height: 60px; border-radius: 4px; cursor: pointer"
                :src="formatImageUrl(scope.row.images)[0]"
                fit="cover"
                :preview-teleported="false"
                @click.stop="handleDetail(scope.row)"
              />
              <span v-else style="color: #909399">无图片</span>
            </template>
          </el-table-column>
          <el-table-column property="tags" label="标签" width="100" align="center">
            <template #default="scope">
              <el-tag :type="scope.row.tags === 1 ? 'warning' : scope.row.tags === 2 ? 'success' : 'info'">
                {{ formatTag(scope.row.tags) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="发布时间" width="180">
            <template #default="scope">{{ scope.row.publish_time }}</template>
          </el-table-column>
          <el-table-column property="comment_count" label="评论数" width="90" align="center" />
          <el-table-column property="like_count" label="点赞数" width="90" align="center" />
          <el-table-column property="audit_status" label="审核状态" width="100" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.audit_status === 0" type="warning">待审核</el-tag>
              <el-tag v-else-if="scope.row.audit_status === 1" type="success">已通过</el-tag>
              <el-tag v-else-if="scope.row.audit_status === 2" type="danger">已拒绝</el-tag>
            </template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" width="220" align="center">
            <template #default="scope">
              <el-button
                v-if="scope.row.audit_status === 0"
                link
                type="success"
                size="small"
                @click="handleAudit(scope.row, 1)"
              >
                通过
              </el-button>
              <el-button
                v-if="scope.row.audit_status === 0"
                link
                type="warning"
                size="small"
                @click="handleAudit(scope.row, 2)"
              >
                拒绝
              </el-button>
              <el-button link type="primary" size="small" @click="handleDetail(scope.row)">
                详情
              </el-button>
              <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="帖子详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="发布人">{{ detailData.nickname }}</el-descriptions-item>
        <el-descriptions-item label="标签">
          <el-tag>{{ formatTag(detailData.tags) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发布内容" :span="2">
          {{ detailData.content }}
        </el-descriptions-item>
        <el-descriptions-item label="发布图片" :span="2">
          <div v-if="detailData.images && formatImageUrl(detailData.images).length > 0" class="image-list">
            <el-image
              v-for="(img, index) in formatImageUrl(detailData.images)"
              :key="index"
              style="width: 100px; height: 100px; margin-right: 10px; border-radius: 4px"
              :src="img"
              :preview-src-list="formatImageUrl(detailData.images)"
              fit="cover"
            />
          </div>
          <span v-else style="color: #909399">无图片</span>
        </el-descriptions-item>
        <el-descriptions-item label="评论数">{{ detailData.comment_count || 0 }}</el-descriptions-item>
        <el-descriptions-item label="点赞数">{{ detailData.like_count || 0 }}</el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag v-if="detailData.audit_status === 0" type="warning">待审核</el-tag>
          <el-tag v-else-if="detailData.audit_status === 1" type="success">已通过</el-tag>
          <el-tag v-else-if="detailData.audit_status === 2" type="danger">已拒绝</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发布时间">{{ detailData.publish_time }}</el-descriptions-item>
        <el-descriptions-item v-if="detailData.audit_reason" label="审核意见" :span="2">
          {{ detailData.audit_reason }}
        </el-descriptions-item>
      </el-descriptions>

      <!-- 评论列表 -->
      <el-divider content-position="left">
        <span style="font-size: 16px; font-weight: 600; color: #303133">
          评论列表 ({{ commentList.length }})
        </span>
      </el-divider>
      
      <div v-loading="commentLoading" class="comment-section">
        <el-empty v-if="commentList.length === 0" description="暂无评论" :image-size="80" />
        
        <div v-else class="comment-list">
          <div v-for="comment in commentList" :key="comment.id" class="comment-item">
            <div class="comment-header">
              <div class="comment-user">
                <el-avatar :size="40" :src="comment.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" />
                <div class="user-info">
                  <div class="nickname">{{ comment.nickname }}</div>
                  <div class="time">{{ comment.create_time }}</div>
                </div>
              </div>
              <el-button 
                type="danger" 
                size="small" 
                link
                @click="handleDeleteComment(comment)"
              >
                删除
              </el-button>
            </div>
            <div class="comment-content">{{ comment.content }}</div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog
      v-model="auditVisible"
      :title="auditForm.status === 1 ? '通过审核' : '拒绝审核'"
      width="500px"
    >
      <el-form :model="auditForm" label-width="100px">
        <el-form-item label="发布人">
          <el-input v-model="auditForm.nickname" disabled />
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input
            v-model="auditForm.remark"
            type="textarea"
            :rows="4"
            placeholder="请输入审核意见（选填）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAudit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <DeleteConfirm
      v-model="deleteVisible"
      :message="deleteMessage"
      @confirm="confirmDelete"
    />

    <!-- 删除评论确认对话框 -->
    <el-dialog
      v-model="deleteCommentVisible"
      title="删除确认"
      width="400px"
      :append-to-body="true"
    >
      <div style="padding: 20px 0;">
        <el-icon style="color: #e6a23c; font-size: 24px; margin-right: 12px; vertical-align: middle;">
          <WarningFilled />
        </el-icon>
        <span style="font-size: 16px; vertical-align: middle;">
          确定要删除用户"{{ deleteCommentData?.nickname }}"的这条评论吗？删除后将无法恢复。
        </span>
      </div>
      <template #footer>
        <el-button @click="deleteCommentVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmDeleteComment">确定删除</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="less" scoped>
.home {
  height: 100%;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 15px;

  .nav {
    box-sizing: border-box;
    width: 100%;
    background-color: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

    .search-form {
      display: flex;
      flex-wrap: wrap;
      gap: 0;

      :deep(.el-form-item) {
        margin-bottom: 0;
        margin-right: 15px;
      }
    }
  }

  .main {
    box-sizing: border-box;
    flex: 1;
    width: 100%;
    background-color: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    display: flex;
    flex-direction: column;

    .header {
      display: flex;
      height: 50px;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;

      .title {
        font-size: 20px;
        font-weight: 600;
        color: #303133;
      }
    }

    .table {
      flex: 1;
      display: flex;
      flex-direction: column;

      .pagination {
        margin-top: 20px;
        display: flex;
        justify-content: flex-end;
      }
    }
  }

  .image-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
}

// 评论区域样式
.comment-section {
  margin-top: 20px;
  max-height: 400px;
  overflow-y: auto;

  .comment-list {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .comment-item {
      padding: 16px;
      background-color: #f5f7fa;
      border-radius: 8px;
      transition: all 0.3s;

      &:hover {
        background-color: #ecf5ff;
      }

      .comment-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .comment-user {
          display: flex;
          align-items: center;
          gap: 12px;

          .user-info {
            display: flex;
            flex-direction: column;
            gap: 4px;

            .nickname {
              font-size: 14px;
              font-weight: 600;
              color: #303133;
            }

            .time {
              font-size: 12px;
              color: #909399;
            }
          }
        }
      }

      .comment-content {
        font-size: 14px;
        line-height: 1.6;
        color: #606266;
        padding-left: 52px;
        word-wrap: break-word;
      }
    }
  }
}
</style>

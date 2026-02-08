<template>
  <div class="vacate">
    <div class="nav">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input 
            v-model="searchForm.studentNumber" 
            placeholder="学号" 
            clearable 
            style="width: 180px"
            prefix-icon="Postcard"
          />
        </el-form-item>
        <el-form-item>
          <el-select 
            v-model="searchForm.status" 
            clearable 
            placeholder="审核状态" 
            style="width: 180px"
          >
            <el-option label="待审批" :value="0" />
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
    <div class="main">
      <div class="header">
        <div class="title">请假管理</div>
      </div>
      <div class="table">
        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="student_number" label="学号" width="120" />
          <el-table-column prop="student_name" label="姓名" width="100" />
          <el-table-column prop="reason" label="请假原因" min-width="200" show-overflow-tooltip />
          <el-table-column prop="start_time" label="开始时间" width="120" />
          <el-table-column prop="end_time" label="结束时间" width="120" />
          <el-table-column prop="days" label="请假天数" width="100" align="center" />
          <el-table-column prop="status" label="审核状态" width="100" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.status === 0" type="warning">待审批</el-tag>
              <el-tag v-else-if="scope.row.status === 1" type="success">已通过</el-tag>
              <el-tag v-else-if="scope.row.status === 2" type="danger">已拒绝</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="create_time" label="申请时间" width="180" />
          <el-table-column fixed="right" label="操作" width="200" align="center">
            <template #default="scope">
              <el-button link type="primary" size="small" @click="handleDetail(scope.row)">详情</el-button>
              <el-button 
                v-if="scope.row.status === 0" 
                link 
                type="success" 
                size="small" 
                @click="handleAudit(scope.row, 1)"
              >
                通过
              </el-button>
              <el-button 
                v-if="scope.row.status === 0" 
                link 
                type="danger" 
                size="small" 
                @click="handleAudit(scope.row, 2)"
              >
                拒绝
              </el-button>
              <el-button link type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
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
    <el-dialog v-model="detailVisible" title="请假详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="学号">{{ detailData.student_number }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ detailData.student_name }}</el-descriptions-item>
        <el-descriptions-item label="请假原因" :span="2">{{ detailData.reason }}</el-descriptions-item>
        <el-descriptions-item label="开始时间">{{ detailData.start_time }}</el-descriptions-item>
        <el-descriptions-item label="结束时间">{{ detailData.end_time }}</el-descriptions-item>
        <el-descriptions-item label="请假天数">{{ detailData.days }} 天</el-descriptions-item>
        <el-descriptions-item label="审核状态">
          <el-tag v-if="detailData.status === 0" type="warning">待审批</el-tag>
          <el-tag v-else-if="detailData.status === 1" type="success">已通过</el-tag>
          <el-tag v-else-if="detailData.status === 2" type="danger">已拒绝</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请时间" :span="2">{{ detailData.create_time }}</el-descriptions-item>
        <el-descriptions-item v-if="detailData.remark" label="审批意见" :span="2">
          {{ detailData.remark }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog v-model="auditVisible" :title="auditForm.status === 1 ? '通过审批' : '拒绝审批'" width="500px">
      <el-form :model="auditForm" label-width="100px">
        <el-form-item label="学生姓名">
          <el-input v-model="auditForm.student_name" disabled />
        </el-form-item>
        <el-form-item label="审批意见">
          <el-input
            v-model="auditForm.remark"
            type="textarea"
            :rows="4"
            placeholder="请输入审批意见（选填）"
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, shallowRef } from 'vue'
import { Search, RefreshRight } from '@element-plus/icons-vue'
import { getVacateListApi, auditVacateApi, deleteVacateApi } from '@/api/vacate'
import { ElMessage } from 'element-plus'
import DeleteConfirm from '@/components/DeleteConfirm.vue'

// 搜索表单
const searchForm = reactive({
  studentNumber: '',
  status: undefined as number | undefined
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

// 审核对话框
const auditVisible = ref(false)
const auditForm = reactive({
  id: 0,
  student_name: '',
  status: 1,
  remark: ''
})

// 删除确认对话框
const deleteVisible = ref(false)
const deleteMessage = ref('')
const deleteRow = ref<any>(null)

// 获取请假列表
const getVacateList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getVacateListApi(params)
    if (res.code === 1000) {
      tableData.value = res.data.list || []
      pagination.total = res.data.total || 0
    }
  } catch (error) {
    console.error('获取请假列表失败', error)
    ElMessage.error('获取请假列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getVacateList()
}

// 重置
const handleReset = () => {
  searchForm.studentNumber = ''
  searchForm.status = undefined
  pagination.page = 1
  getVacateList()
}

// 查看详情
const handleDetail = (row: any) => {
  detailData.value = { ...row }
  detailVisible.value = true
}

// 审核
const handleAudit = (row: any, status: number) => {
  auditForm.id = row.id
  auditForm.student_name = row.student_name
  auditForm.status = status
  auditForm.remark = ''
  auditVisible.value = true
}

// 确认审核
const confirmAudit = async () => {
  try {
    const data = {
      id: auditForm.id,
      status: auditForm.status,
      remark: auditForm.remark
    }
    const res = await auditVacateApi(data)
    if (res.code === 1000) {
      ElMessage.success('审批成功')
      auditVisible.value = false
      getVacateList()
    } else {
      ElMessage.error(res.message || '审批失败')
    }
  } catch (error) {
    console.error('审批失败', error)
    ElMessage.error('审批失败')
  }
}

// 删除
const handleDelete = (row: any) => {
  deleteRow.value = row
  deleteMessage.value = `确定要删除学生"${row.student_name}"（学号：${row.student_number}）的请假记录吗？删除后将无法恢复。`
  deleteVisible.value = true
}

// 确认删除
const confirmDelete = async () => {
  try {
    const res = await deleteVacateApi(deleteRow.value.id)
    if (res.code === 1000) {
      ElMessage.success('删除成功')
      getVacateList()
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
  getVacateList()
}

const handleCurrentChange = (val: number) => {
  pagination.page = val
  getVacateList()
}

onMounted(() => {
  getVacateList()
})
</script>

<style lang="less" scoped>
.vacate {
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
}
</style>

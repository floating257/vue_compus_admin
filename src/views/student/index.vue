<script lang="ts" setup>
import { onMounted, reactive, ref, shallowRef } from 'vue'
import { Search, RefreshRight, CircleCheck } from '@element-plus/icons-vue'
import { getStudentListApi, addStudentApi, editStudentApi, deleteStudentApi, resetStudentPasswordApi } from '@/api/student'
import { ElMessage } from 'element-plus'
import DeleteConfirm from '@/components/DeleteConfirm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

// 搜索表单
const searchForm = reactive({
  number: '',
  name: '',
  sex: undefined as number | undefined,
  professional: '',
  teacher: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const studentList = shallowRef([])
const loading = ref(false)

// 对话框控制
const dialogVisible = ref(false)
const dialogTitle = ref('添加学生')
const isEdit = ref(false)

// 详情对话框
const detailVisible = ref(false)
const detailData = ref<any>({})

// 表单数据
const formData = reactive({
  id: undefined as number | undefined,
  studentNumber: '',
  name: '',
  sex: 1,
  age: undefined as number | undefined,
  professional: '',
  status: 1,
  teacher: '',
  phoneNumber: '',
  hometown: ''
})

// 表单规则
const formRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  sex: [{ required: true, message: '请选择性别', trigger: 'change' }],
  professional: [{ required: true, message: '请输入专业', trigger: 'blur' }],
  teacher: [{ required: true, message: '请输入辅导员', trigger: 'blur' }]
}

const formRef = ref()

// 删除确认对话框
const deleteVisible = ref(false)
const deleteMessage = ref('')
const deleteRow = ref<any>(null)

// 重置密码确认对话框
const resetPasswordVisible = ref(false)
const resetPasswordMessage = ref('')
const resetPasswordRow = ref<any>(null)

// 成功提示
const successToast = ref(false)
const successMessage = ref('')

const showSuccessToast = (message: string) => {
  successMessage.value = message
  successToast.value = true
  setTimeout(() => {
    successToast.value = false
  }, 3000)
}

// 获取学生列表
const getStudentList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    
    // 只添加有值的搜索条件
    if (searchForm.number) params.number = searchForm.number
    if (searchForm.name) params.name = searchForm.name
    if (searchForm.sex !== undefined) params.sex = searchForm.sex
    if (searchForm.professional) params.professional = searchForm.professional
    if (searchForm.teacher) params.teacher = searchForm.teacher
    
    console.log('请求参数:', params)
    const res = await getStudentListApi(params)
    console.log('返回数据:', res)
    
    if (res.code === 1000) {
      studentList.value = res.data.list || []
      pagination.total = res.data.total || 0
      console.log('学生列表:', studentList.value)
    } else {
      ElMessage.error(res.message || '获取学生列表失败')
    }
  } catch (error) {
    console.error('获取学生列表失败', error)
    ElMessage.error('获取学生列表失败，请检查后端服务是否启动')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getStudentList()
}

// 重置
const handleReset = () => {
  searchForm.number = ''
  searchForm.name = ''
  searchForm.sex = undefined
  searchForm.professional = ''
  searchForm.teacher = ''
  pagination.page = 1
  getStudentList()
}

// 打开添加对话框
const handleAdd = () => {
  dialogTitle.value = '添加学生'
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

// 查看详情
const handleDetail = (row: any) => {
  detailData.value = { ...row }
  detailVisible.value = true
}

// 打开编辑对话框
const handleEdit = (row: any) => {
  dialogTitle.value = '编辑学生'
  isEdit.value = true
  Object.assign(formData, {
    id: row.id,
    studentNumber: row.number,
    name: row.name,
    sex: row.sex,
    age: row.age,
    professional: row.professional,
    status: row.status,
    teacher: row.teacher,
    phoneNumber: row.phone_number || '',
    hometown: row.hometown || ''
  })
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  formData.id = undefined
  formData.studentNumber = ''
  formData.name = ''
  formData.sex = 1
  formData.age = undefined
  formData.professional = ''
  formData.status = 1
  formData.teacher = ''
  formData.phoneNumber = ''
  formData.hometown = ''
  formRef.value?.clearValidate()
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
    
    let res
    if (isEdit.value) {
      // 编辑学生
      const data = {
        studentNumber: formData.studentNumber,
        name: formData.name,
        sex: formData.sex,
        age: formData.age,
        professional: formData.professional,
        teacher: formData.teacher,
        status: formData.status,
        phoneNumber: formData.phoneNumber,
        hometown: formData.hometown
      }
      console.log('编辑学生数据:', data)
      res = await editStudentApi(data)
    } else {
      // 添加学生（后端会自动生成学号和默认密码）
      const data = {
        name: formData.name,
        sex: formData.sex,
        age: formData.age,
        professional: formData.professional,
        teacher: formData.teacher,
        status: formData.status,
        phoneNumber: formData.phoneNumber,
        hometown: formData.hometown
      }
      res = await addStudentApi(data)
    }
    
    if (res.code === 1000) {
      ElMessage.success(isEdit.value ? '编辑成功' : '添加成功，默认密码为123456')
      dialogVisible.value = false
      getStudentList()
    } else {
      ElMessage.error(res.message || (isEdit.value ? '编辑失败' : '添加失败'))
    }
  } catch (error) {
    console.error('提交失败', error)
    ElMessage.error('操作失败')
  }
}

// 删除学生
const handleDelete = (row: any) => {
  deleteRow.value = row
  deleteMessage.value = `确定要删除学生"${row.name}"（学号：${row.number}）吗？删除后该学生状态将变为已删除。`
  deleteVisible.value = true
}

// 确认删除
const confirmDelete = async () => {
  try {
    const res = await deleteStudentApi(deleteRow.value.id)
    if (res.code === 1000) {
      ElMessage.success('删除成功')
      getStudentList()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    console.error('删除失败', error)
    ElMessage.error('删除失败')
  }
}

// 重置密码
const handleResetPassword = (row: any) => {
  resetPasswordRow.value = row
  resetPasswordMessage.value = `确定要重置学生"${row.name}"（学号：${row.number}）的密码吗？密码将重置为：123456`
  resetPasswordVisible.value = true
}

// 确认重置密码
const confirmResetPassword = async () => {
  try {
    const res = await resetStudentPasswordApi(resetPasswordRow.value.id)
    if (res.code === 1000) {
      showSuccessToast('密码重置成功，新密码为：123456')
    } else {
      ElMessage({
        message: res.message || '密码重置失败',
        type: 'error',
        duration: 3000,
        showClose: true
      })
    }
  } catch (error) {
    console.error('重置密码失败', error)
    ElMessage({
      message: '密码重置失败',
      type: 'error',
      duration: 3000,
      showClose: true
    })
  }
}

// 分页
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  pagination.page = 1
  getStudentList()
}

const handleCurrentChange = (val: number) => {
  pagination.page = val
  getStudentList()
}

onMounted(getStudentList)
</script>

<template>
  <div class="home">
    <!-- 头部搜索 -->
    <div class="nav">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.number"
            placeholder="学号"
            clearable
            style="width: 160px"
            prefix-icon="Postcard"
          />
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="searchForm.name"
            placeholder="姓名"
            clearable
            style="width: 160px"
            prefix-icon="User"
          />
        </el-form-item>
        <el-form-item>
          <el-select
            v-model="searchForm.sex"
            placeholder="性别"
            clearable
            style="width: 120px"
          >
            <el-option label="男" :value="1" />
            <el-option label="女" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="searchForm.teacher"
            placeholder="辅导员"
            clearable
            style="width: 160px"
            prefix-icon="Avatar"
          />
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
        <h3>学生信息管理</h3>
        <div class="operation">
          <el-button type="primary" @click="handleAdd">添加学生</el-button>
        </div>
      </div>
      <div class="table">
        <el-table :data="studentList" border style="width: 100%" v-loading="loading">
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="number" label="学号" width="120" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="sex" label="性别" width="80" align="center">
            <template #default="scope">
              {{ scope.row.sex === 1 ? '男' : '女' }}
            </template>
          </el-table-column>
          <el-table-column prop="age" label="年龄" width="80" align="center" />
          <el-table-column prop="professional" label="专业" min-width="150" show-overflow-tooltip />
          <el-table-column prop="phone_number" label="联系电话" width="120" />
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.status === 1" type="success">在读</el-tag>
              <el-tag v-else-if="scope.row.status === 2" type="info">毕业</el-tag>
              <el-tag v-else type="danger">已删除</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="teacher" label="辅导员" width="120" />
          <el-table-column prop="create_time" label="创建时间" width="180" />
          <el-table-column fixed="right" label="操作" width="280" align="center">
            <template #default="scope">
              <el-button link type="primary" size="small" @click="handleDetail(scope.row)">
                详情
              </el-button>
              <el-button link type="success" size="small" @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button link type="warning" size="small" @click="handleResetPassword(scope.row)">
                重置密码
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

    <!-- 添加/编辑学生对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item v-if="isEdit" label="学号">
          <el-input v-model="formData.studentNumber" disabled />
        </el-form-item>
        <el-alert
          v-if="!isEdit"
          title="学号和密码将自动生成，默认密码为：123456"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        />
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="sex">
          <el-radio-group v-model="formData.sex">
            <el-radio :value="1">男</el-radio>
            <el-radio :value="2">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="年龄">
          <el-input-number v-model="formData.age" :min="1" :max="100" placeholder="请输入年龄" />
        </el-form-item>
        <el-form-item label="专业" prop="professional">
          <el-input v-model="formData.professional" placeholder="请输入学生专业" />
        </el-form-item>
        <el-form-item label="辅导员" prop="teacher">
          <el-input v-model="formData.teacher" placeholder="请输入学生对应辅导员" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="formData.phoneNumber" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="家乡">
          <el-input v-model="formData.hometown" placeholder="请输入家乡" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :value="1">在读</el-radio>
            <el-radio :value="2">毕业</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 学生详情对话框 -->
    <el-dialog v-model="detailVisible" title="学生详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="学号">{{ detailData.number }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ detailData.name }}</el-descriptions-item>
        <el-descriptions-item label="性别">
          {{ detailData.sex === 1 ? '男' : '女' }}
        </el-descriptions-item>
        <el-descriptions-item label="年龄">{{ detailData.age || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="专业" :span="2">{{ detailData.professional }}</el-descriptions-item>
        <el-descriptions-item label="辅导员">{{ detailData.teacher }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone_number || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="家乡" :span="2">{{ detailData.hometown || '未填写' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="detailData.status === 1" type="success">在读</el-tag>
          <el-tag v-else-if="detailData.status === 2" type="info">毕业</el-tag>
          <el-tag v-else type="danger">已删除</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.create_time }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button type="primary" @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <DeleteConfirm
      v-model="deleteVisible"
      :message="deleteMessage"
      @confirm="confirmDelete"
    />

    <!-- 重置密码确认对话框 -->
    <ConfirmDialog
      v-model="resetPasswordVisible"
      title="重置密码确认"
      :message="resetPasswordMessage"
      @confirm="confirmResetPassword"
    />

    <!-- 成功提示框 -->
    <transition name="fade">
      <div v-if="successToast" class="success-toast">
        <el-icon class="success-icon" :size="24">
          <CircleCheck />
        </el-icon>
        <span class="success-text">{{ successMessage }}</span>
      </div>
    </transition>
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

      h3 {
        font-size: 20px;
        font-weight: 600;
        color: #303133;
        margin: 0;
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

// 成功提示框样式
.success-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  background: #67c23a;
  color: #fff;
  padding: 15px 25px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 500;

  .success-icon {
    flex-shrink: 0;
  }

  .success-text {
    line-height: 1.4;
  }
}

// 淡入淡出动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

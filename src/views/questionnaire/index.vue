<script lang="ts" setup>
import { onMounted, reactive, ref, shallowRef } from 'vue'
import { Search, RefreshRight, Plus, Delete } from '@element-plus/icons-vue'
import { 
  getQuestionnaireListApi, 
  createQuestionnaireApi, 
  editQuestionnaireApi, 
  deleteQuestionnaireApi,
  updateQuestionnaireStatusApi,
  getQuestionnaireStatisticsApi,
  getAnswerListApi
} from '@/api/questionnaire'
import { ElMessage } from 'element-plus'
import DeleteConfirm from '@/components/DeleteConfirm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

// 搜索表单
const searchForm = reactive({
  title: '',
  status: undefined as number | undefined
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const questionnaireList = shallowRef([])
const loading = ref(false)

// 抽屉控制
const drawerVisible = ref(false)
const drawerTitle = ref('创建问卷')
const isEdit = ref(false)

// 统计抽屉
const statisticsDrawerVisible = ref(false)
const statisticsData = ref<any>({})
const statisticsLoading = ref(false)

// 答案列表抽屉
const answerDrawerVisible = ref(false)
const answerList = ref([])
const answerPagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})
const currentQuestionnaireId = ref(0)

// 表单数据
const formData = reactive({
  id: undefined as number | undefined,
  title: '',
  description: '',
  questions: [] as any[],
  start_time: '',
  end_time: ''
})

// 表单规则
const formRules = {
  title: [{ required: true, message: '请输入问卷标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入问卷描述', trigger: 'blur' }]
}

const formRef = ref()

// 删除确认对话框
const deleteVisible = ref(false)
const deleteMessage = ref('')
const deleteRow = ref<any>(null)

// 状态确认对话框
const statusConfirmVisible = ref(false)
const statusConfirmMessage = ref('')
const statusChangeRow = ref<any>(null)

// 问题类型选项
const questionTypes = [
  { label: '单选题', value: 'single' },
  { label: '多选题', value: 'multiple' },
  { label: '文本题', value: 'text' }
]

// 获取问卷列表
const getQuestionnaireList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    
    if (searchForm.title) params.title = searchForm.title
    if (searchForm.status !== undefined) params.status = searchForm.status
    
    const res = await getQuestionnaireListApi(params)
    
    if (res.code === 1000) {
      questionnaireList.value = res.data.list || []
      pagination.total = res.data.total || 0
    } else {
      ElMessage.error(res.message || '获取问卷列表失败')
    }
  } catch (error) {
    console.error('获取问卷列表失败', error)
    ElMessage.error('获取问卷列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  getQuestionnaireList()
}

// 重置
const handleReset = () => {
  searchForm.title = ''
  searchForm.status = undefined
  pagination.page = 1
  getQuestionnaireList()
}

// 打开创建抽屉
const handleAdd = () => {
  drawerTitle.value = '创建问卷'
  isEdit.value = false
  resetForm()
  drawerVisible.value = true
}

// 打开编辑抽屉
const handleEdit = (row: any) => {
  drawerTitle.value = '编辑问卷'
  isEdit.value = true
  Object.assign(formData, {
    id: row.id,
    title: row.title,
    description: row.description,
    questions: JSON.parse(JSON.stringify(row.questions)),
    start_time: row.start_time || '',
    end_time: row.end_time || ''
  })
  drawerVisible.value = true
}

// 重置表单
const resetForm = () => {
  formData.id = undefined
  formData.title = ''
  formData.description = ''
  formData.questions = []
  formData.start_time = ''
  formData.end_time = ''
  formRef.value?.clearValidate()
}

// 添加问题
const addQuestion = () => {
  formData.questions.push({
    title: '',
    type: 'single',
    options: ['选项1', '选项2'],
    required: true
  })
}

// 删除问题
const deleteQuestion = (index: number) => {
  formData.questions.splice(index, 1)
}

// 添加选项
const addOption = (questionIndex: number) => {
  const question = formData.questions[questionIndex]
  if (question.type !== 'text') {
    question.options.push(`选项${question.options.length + 1}`)
  }
}

// 删除选项
const deleteOption = (questionIndex: number, optionIndex: number) => {
  const question = formData.questions[questionIndex]
  if (question.options.length > 2) {
    question.options.splice(optionIndex, 1)
  } else {
    ElMessage.warning('至少保留两个选项')
  }
}

// 问题类型改变
const onQuestionTypeChange = (question: any) => {
  if (question.type === 'text') {
    question.options = []
  } else if (question.options.length === 0) {
    question.options = ['选项1', '选项2']
  }
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
    
    if (formData.questions.length === 0) {
      ElMessage.warning('请至少添加一个问题')
      return
    }

    // 验证问题
    for (let i = 0; i < formData.questions.length; i++) {
      const q = formData.questions[i]
      if (!q.title.trim()) {
        ElMessage.warning(`第${i + 1}个问题标题不能为空`)
        return
      }
      if (q.type !== 'text' && q.options.length < 2) {
        ElMessage.warning(`第${i + 1}个问题至少需要两个选项`)
        return
      }
    }
    
    const data = {
      title: formData.title,
      description: formData.description,
      questions: formData.questions,
      start_time: formData.start_time || undefined,
      end_time: formData.end_time || undefined
    }

    let res
    if (isEdit.value) {
      res = await editQuestionnaireApi({ ...data, id: formData.id })
    } else {
      res = await createQuestionnaireApi(data)
    }
    
    if (res.code === 1000) {
      ElMessage.success(isEdit.value ? '编辑成功' : '创建成功')
      drawerVisible.value = false
      getQuestionnaireList()
    } else {
      ElMessage.error(res.message || (isEdit.value ? '编辑失败' : '创建失败'))
    }
  } catch (error) {
    console.error('提交失败', error)
  }
}

// 删除问卷
const handleDelete = (row: any) => {
  deleteRow.value = row
  deleteMessage.value = `确定要删除问卷"${row.title}"吗？删除后将无法恢复，且相关答案也会被删除。`
  deleteVisible.value = true
}

// 确认删除
const confirmDelete = async () => {
  try {
    const res = await deleteQuestionnaireApi(deleteRow.value.id)
    if (res.code === 1000) {
      ElMessage.success('删除成功')
      getQuestionnaireList()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    console.error('删除失败', error)
    ElMessage.error('删除失败')
  }
}

// 更新状态
const handleStatusChange = async (row: any) => {
  statusChangeRow.value = row
  const statusText = row.status === 1 ? '进行中' : '已结束'
  statusConfirmMessage.value = `确定要将问卷状态改为"${statusText}"吗？`
  statusConfirmVisible.value = true
}

// 确认状态更改
const confirmStatusChange = async () => {
  try {
    const row = statusChangeRow.value
    const res = await updateQuestionnaireStatusApi(row.id, row.status)
    if (res.code === 1000) {
      ElMessage.success('状态更新成功')
      getQuestionnaireList()
    } else {
      ElMessage.error(res.message || '状态更新失败')
      // 恢复原状态
      row.status = row.status === 1 ? 2 : 1
    }
  } catch (error) {
    console.error('状态更新失败', error)
    ElMessage.error('状态更新失败')
    // 恢复原状态
    statusChangeRow.value.status = statusChangeRow.value.status === 1 ? 2 : 1
  }
}

// 取消状态更改
const cancelStatusChange = () => {
  // 恢复原状态
  statusChangeRow.value.status = statusChangeRow.value.status === 1 ? 2 : 1
}

// 查看统计
const handleViewStatistics = async (row: any) => {
  statisticsLoading.value = true
  statisticsDrawerVisible.value = true
  try {
    const res = await getQuestionnaireStatisticsApi(row.id)
    if (res.code === 1000) {
      statisticsData.value = res.data
    } else {
      ElMessage.error(res.message || '获取统计数据失败')
    }
  } catch (error) {
    console.error('获取统计数据失败', error)
    ElMessage.error('获取统计数据失败')
  } finally {
    statisticsLoading.value = false
  }
}

// 查看答案列表
const handleViewAnswers = async (row: any) => {
  currentQuestionnaireId.value = row.id
  answerPagination.page = 1
  answerDrawerVisible.value = true
  await getAnswerList()
}

// 获取答案列表
const getAnswerList = async () => {
  try {
    const res = await getAnswerListApi({
      questionnaire_id: currentQuestionnaireId.value,
      page: answerPagination.page,
      pageSize: answerPagination.pageSize
    })
    if (res.code === 1000) {
      answerList.value = res.data.list || []
      answerPagination.total = res.data.total || 0
    } else {
      ElMessage.error(res.message || '获取答案列表失败')
    }
  } catch (error) {
    console.error('获取答案列表失败', error)
    ElMessage.error('获取答案列表失败')
  }
}

// 答案列表分页
const handleAnswerPageChange = (val: number) => {
  answerPagination.page = val
  getAnswerList()
}

// 查看答案详情
const answerDetailVisible = ref(false)
const currentAnswerDetail = ref<any>(null)

const viewAnswerDetail = (row: any) => {
  currentAnswerDetail.value = row
  answerDetailVisible.value = true
}

// 分页
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  pagination.page = 1
  getQuestionnaireList()
}

const handleCurrentChange = (val: number) => {
  pagination.page = val
  getQuestionnaireList()
}

onMounted(getQuestionnaireList)
</script>

<template>
  <div class="questionnaire-page">
    <!-- 头部搜索 -->
    <div class="nav">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item>
          <el-input
            v-model="searchForm.title"
            placeholder="问卷标题"
            clearable
            style="width: 200px"
            prefix-icon="Document"
          />
        </el-form-item>
        <el-form-item>
          <el-select
            v-model="searchForm.status"
            placeholder="状态"
            clearable
            style="width: 150px"
          >
            <el-option label="进行中" :value="1" />
            <el-option label="已结束" :value="2" />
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
        <h3>问卷管理</h3>
        <div class="operation">
          <el-button type="primary" @click="handleAdd">创建问卷</el-button>
        </div>
      </div>
      <div class="table">
        <el-table :data="questionnaireList" border style="width: 100%" v-loading="loading">
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="title" label="问卷标题" min-width="200" show-overflow-tooltip />
          <el-table-column prop="description" label="问卷描述" min-width="250" show-overflow-tooltip />
          <el-table-column prop="submit_count" label="提交人数" width="100" align="center" />
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="scope">
              <el-tag v-if="scope.row.status === 1" type="success">进行中</el-tag>
              <el-tag v-else type="info">已结束</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作状态" width="100" align="center">
            <template #default="scope">
              <el-switch
                v-model="scope.row.status"
                :active-value="1"
                :inactive-value="2"
                @change="handleStatusChange(scope.row)"
              />
            </template>
          </el-table-column>
          <el-table-column prop="start_time" label="开始时间" width="180" />
          <el-table-column prop="end_time" label="结束时间" width="180" />
          <el-table-column prop="create_time" label="创建时间" width="180" />
          <el-table-column fixed="right" label="操作" width="280" align="center">
            <template #default="scope">
              <el-button link type="primary" size="small" @click="handleViewStatistics(scope.row)">
                统计
              </el-button>
              <el-button link type="info" size="small" @click="handleViewAnswers(scope.row)">
                答案
              </el-button>
              <el-button link type="success" size="small" @click="handleEdit(scope.row)">
                编辑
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

    <!-- 创建/编辑问卷抽屉 -->
    <el-drawer
      v-model="drawerVisible"
      :title="drawerTitle"
      direction="rtl"
      size="60%"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="问卷标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入问卷标题" />
        </el-form-item>
        <el-form-item label="问卷描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入问卷描述"
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间">
              <el-date-picker
                v-model="formData.start_time"
                type="datetime"
                placeholder="选择开始时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间">
              <el-date-picker
                v-model="formData.end_time"
                type="datetime"
                placeholder="选择结束时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <span style="font-weight: 600; font-size: 16px">问题列表</span>
        </el-divider>

        <!-- 问题列表 -->
        <div class="questions-container">
          <div
            v-for="(question, qIndex) in formData.questions"
            :key="qIndex"
            class="question-item"
          >
            <div class="question-header">
              <span class="question-number">问题 {{ qIndex + 1 }}</span>
              <el-button
                type="danger"
                :icon="Delete"
                size="small"
                circle
                @click="deleteQuestion(qIndex)"
              />
            </div>

            <el-form-item label="问题标题">
              <el-input v-model="question.title" placeholder="请输入问题标题" />
            </el-form-item>

            <el-form-item label="问题类型">
              <el-select
                v-model="question.type"
                placeholder="选择问题类型"
                @change="onQuestionTypeChange(question)"
                style="width: 100%"
              >
                <el-option
                  v-for="type in questionTypes"
                  :key="type.value"
                  :label="type.label"
                  :value="type.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="是否必填">
              <el-switch v-model="question.required" />
            </el-form-item>

            <!-- 选项列表 -->
            <el-form-item v-if="question.type !== 'text'" label="选项列表">
              <div class="options-container">
                <div
                  v-for="(option, oIndex) in question.options"
                  :key="oIndex"
                  class="option-item"
                >
                  <el-input v-model="question.options[oIndex]" placeholder="请输入选项内容" />
                  <el-button
                    type="danger"
                    :icon="Delete"
                    size="small"
                    circle
                    @click="deleteOption(qIndex, oIndex)"
                  />
                </div>
                <el-button type="primary" :icon="Plus" size="small" @click="addOption(qIndex)">
                  添加选项
                </el-button>
              </div>
            </el-form-item>
          </div>

          <el-button type="primary" :icon="Plus" @click="addQuestion" style="width: 100%">
            添加问题
          </el-button>
        </div>
      </el-form>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="drawerVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-drawer>

    <!-- 统计抽屉 -->
    <el-drawer
      v-model="statisticsDrawerVisible"
      title="问卷统计"
      direction="rtl"
      size="50%"
    >
      <div v-loading="statisticsLoading">
        <el-descriptions :column="2" border style="margin-bottom: 20px">
          <el-descriptions-item label="问卷标题" :span="2">
            {{ statisticsData.questionnaire?.title }}
          </el-descriptions-item>
          <el-descriptions-item label="提交人数">
            {{ statisticsData.submit_count }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag v-if="statisticsData.questionnaire?.status === 1" type="success">进行中</el-tag>
            <el-tag v-else type="info">已结束</el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">问题统计</el-divider>

        <div
          v-for="(stat, index) in statisticsData.statistics"
          :key="index"
          class="statistics-item"
        >
          <h4>{{ index + 1 }}. {{ stat.question }}</h4>
          <div v-if="stat.type === 'single' || stat.type === 'multiple'">
            <div v-for="(count, option) in stat.statistics" :key="option" class="stat-option">
              <span>{{ option }}:</span>
              <el-progress
                :percentage="statisticsData.submit_count > 0 ? Math.round((count / statisticsData.submit_count) * 100) : 0"
                :format="() => `${count}人`"
              />
            </div>
          </div>
          <div v-else>
            <el-table :data="stat.answers" border style="width: 100%">
              <el-table-column prop="student_name" label="姓名" width="100" />
              <el-table-column prop="student_number" label="学号" width="120" />
              <el-table-column prop="answer" label="答案" show-overflow-tooltip />
            </el-table>
          </div>
        </div>
      </div>
    </el-drawer>

    <!-- 答案列表抽屉 -->
    <el-drawer
      v-model="answerDrawerVisible"
      title="答案列表"
      direction="rtl"
      size="60%"
    >
      <el-table :data="answerList" border style="width: 100%">
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="student_name" label="姓名" width="100" />
        <el-table-column prop="student_number" label="学号" width="120" />
        <el-table-column prop="create_time" label="提交时间" width="180" />
        <el-table-column label="答案详情">
          <template #default="scope">
            <el-button type="primary" size="small" @click="viewAnswerDetail(scope.row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination" style="margin-top: 20px">
        <el-pagination
          v-model:current-page="answerPagination.page"
          :page-size="answerPagination.pageSize"
          layout="total, prev, pager, next"
          :total="answerPagination.total"
          @current-change="handleAnswerPageChange"
        />
      </div>
    </el-drawer>

    <!-- 删除确认对话框 -->
    <DeleteConfirm
      v-model="deleteVisible"
      :message="deleteMessage"
      @confirm="confirmDelete"
    />

    <!-- 状态确认对话框 -->
    <ConfirmDialog
      v-model="statusConfirmVisible"
      title="状态更改确认"
      :message="statusConfirmMessage"
      @confirm="confirmStatusChange"
      @cancel="cancelStatusChange"
    />

    <!-- 答案详情对话框 -->
    <el-dialog
      v-model="answerDetailVisible"
      title="答案详情"
      width="60%"
    >
      <div v-if="currentAnswerDetail">
        <el-descriptions :column="2" border style="margin-bottom: 20px">
          <el-descriptions-item label="姓名">
            {{ currentAnswerDetail.student_name }}
          </el-descriptions-item>
          <el-descriptions-item label="学号">
            {{ currentAnswerDetail.student_number }}
          </el-descriptions-item>
          <el-descriptions-item label="提交时间" :span="2">
            {{ currentAnswerDetail.create_time }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider content-position="left">答案内容</el-divider>

        <div
          v-for="(answer, index) in currentAnswerDetail.answers"
          :key="index"
          class="answer-detail-item"
        >
          <div class="answer-question">
            <strong>{{ index + 1 }}. {{ answer.question }}</strong>
            <el-tag size="small" style="margin-left: 10px">
              {{ answer.type === 'single' ? '单选题' : answer.type === 'multiple' ? '多选题' : '文本题' }}
            </el-tag>
          </div>
          <div class="answer-content">
            <template v-if="Array.isArray(answer.answer)">
              <el-tag
                v-for="(item, idx) in answer.answer"
                :key="idx"
                type="success"
                style="margin-right: 8px"
              >
                {{ item }}
              </el-tag>
            </template>
            <template v-else>
              <div class="text-answer">{{ answer.answer }}</div>
            </template>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="answerDetailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="less" scoped>
.questionnaire-page {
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

.questions-container {
  .question-item {
    background: #f5f7fa;
    padding: 20px;
    border-radius: 8px;
    margin-bottom: 20px;
    border: 1px solid #e4e7ed;

    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;

      .question-number {
        font-size: 16px;
        font-weight: 600;
        color: #409eff;
      }
    }

    .options-container {
      .option-item {
        display: flex;
        gap: 10px;
        margin-bottom: 10px;
        align-items: center;

        .el-input {
          flex: 1;
        }
      }
    }
  }
}

.statistics-item {
  margin-bottom: 30px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;

  h4 {
    margin: 0 0 15px 0;
    color: #303133;
    font-size: 16px;
  }

  .stat-option {
    margin-bottom: 15px;

    span {
      display: inline-block;
      width: 150px;
      font-weight: 500;
    }

    .el-progress {
      width: calc(100% - 160px);
      display: inline-block;
    }
  }
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.answer-detail-item {
  margin-bottom: 25px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;

  .answer-question {
    margin-bottom: 12px;
    color: #303133;
    font-size: 15px;
    display: flex;
    align-items: center;
  }

  .answer-content {
    padding-left: 10px;

    .text-answer {
      padding: 10px;
      background: #fff;
      border-radius: 4px;
      color: #606266;
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-word;
    }
  }
}
</style>


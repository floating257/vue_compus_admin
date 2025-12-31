<script lang="ts" setup>
// 官方插件生态区域
import { reactive, ref } from 'vue';

// 写入的组件
import { Search , RefreshRight} from '@element-plus/icons-vue';

// 1.头部操作输入框
const numberInput = ref('')
const nameInput = ref('')
const sexInput = ref('')
const professInput = ref('')
const teacherInput = ref('')
// 1.1 控制添加学生弹框
const dialogVisible = ref(false)
// 1.2 添加学生表单信息
const form = reactive({
  number: '' ,
  name: '',
  age: '',
  sex: '',
  professional: '' ,
  teacher: '' ,
})
// 开发逻辑代码
const tableData = [
 {
  id: 1,
  number: 202220260001,
  name: '张三',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  status: 1,
  teacher: '小智老师',
 },
 {
  id: 2,
  number: 202220260002,
  name: '李四',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  status: 1,
  teacher: '小智老师',
 },
 {
  id: 3,
  number: 202220260003,
  name: '王五',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  status: 1,
  teacher: '小智老师',
 },
 {
  id: 4,
  number: 202220260004,
  name: '赵六',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  status: 1,
  teacher: '小智老师',
 },
 {
  id: 5,
  number: 202220260005,
  name: '龙七',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  status: 1,
  teacher: '小智老师',
 },
 {
  id: 6,
  number: 202220260006,
  name: '子豪',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  status: 0,
  teacher: '小智老师',
 }
]
</script>


<template>
  <div class="home">
    <!-- 1.头部盒子 -->
    <div class="nav">
     <div class="option">
      <div class="title">筛选</div>
      <el-row  style="margin-top: 10px;">
        <el-col :span="4">
          <div style="height: 32px; line-height: 32px;">
            <span>学号:</span> 
            <el-input
            v-model="numberInput"
            style="width: 200px; margin-left: 10px;"
            placeholder="请输入学号"
            clearable
            />
          </div>
        </el-col>
        <el-col :span="4">
          <div style="height: 32px; line-height: 32px;">
            <span>姓名:</span> 
            <el-input
            v-model="nameInput"
            style="width: 200px; margin-left: 10px;"
            placeholder="请输入姓名"
            clearable
            />
          </div>
        </el-col>
        <el-col :span="4">
          <div style="height: 32px; line-height: 32px;">
            <span>性别:</span> 
            <el-input
            v-model="sexInput"
            style="width: 200px; margin-left: 10px;"
            placeholder="请输入性别"
            clearable
            />
          </div>
        </el-col>
        <el-col :span="4">
          <div style="height: 32px; line-height: 32px;">
            <span>专业:</span> 
            <el-input
            v-model="professInput"
            style="width: 200px; margin-left: 10px;"
            placeholder="请输入专业"
            clearable
            />
          </div>
        </el-col>
        <el-col :span="4">
          <div style="height: 32px; line-height: 32px;">
            <span>辅导员:</span> 
            <el-input
            v-model="teacherInput"
            style="width: 200px; margin-left: 10px;"
            placeholder="请输入学生辅导员"
            clearable
            />
          </div>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" :icon="Search">搜索</el-button>
          <el-button type="default" :icon="RefreshRight">重置</el-button>
        </el-col>
      </el-row>
     </div>
    </div>
    <!-- 2.表格主体 -->
    <div class="main">
      <div class="header">
        <h3>学生信息管理</h3>
        <div class="operation">
          <el-button type="primary" @click="dialogVisible = true" >添加学生</el-button>
        </div>
      </div>
      <div class="table">
        <el-table :data="tableData" border style="width: 100%">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="number" label="学号" width="180" />
          <el-table-column prop="name" label="姓名" width="180" />
          <el-table-column prop="sex" label="性别"  width="180" />
          <el-table-column prop="age" label="年龄"  width="180" />
          <el-table-column prop="professional" label="专业"  width="180" />
          <el-table-column prop="status" label="状态"  width="180" >
            <template #default="scope">
              {{ scope.row.status === 1 ? "在读" : "毕业" }}
            </template>
          </el-table-column>
          <el-table-column prop="teacher" label="辅导员"  width="180" />
          <el-table-column fixed="right" label="Operations" min-width="120">
            <template #default>
              <el-button  type="primary" size="small" >详情</el-button>
              <el-button link type="primary" size="small">编辑</el-button>
              <el-button link type="primary" size="small">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination" style="margin-top: 10px;">
          <el-pagination layout="prev, pager, next" :total="50" />
        </div>
      </div>
    </div>
    <!-- 3.添加学生弹框 -->
    <el-dialog
      v-model="dialogVisible"
      title="添加学生"
      width="600"
      >
      <div class="addForm" style="padding: 10px;">
        <el-form :model="form" label-width="auto" style="max-width: 300px; margin-left: 30px; ">
          <el-form-item label="学号">
            <el-input v-model="form.number" placeholder="请输入学号" />
          </el-form-item>
          <el-form-item label="姓名">
            <el-input v-model="form.name" placeholder="请输入姓名" />
          </el-form-item>
          <el-form-item label="年龄">
            <el-input v-model="form.age"  placeholder="请输入年龄" />
          </el-form-item>
          <el-form-item label="性别">
            <el-radio-group v-model="form.sex">
              <el-radio value="male">男</el-radio>
              <el-radio value="female">女</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="专业">
            <el-input v-model="form.professional" placeholder="请输入学生专业"/>
          </el-form-item>
          <el-form-item label="辅导员">
            <el-input v-model="form.teacher" placeholder="请输入学生对应辅导员"/>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">Cancel</el-button>
          <el-button type="primary" @click="dialogVisible = false">
            Confirm
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="less" scoped>
.home{
  height: 100%;
  padding: 10px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  .nav{
    box-sizing: border-box;
    width: 100%;
    height: 100px;
    background-color: #fff;
    padding: 10px;
    
    .option {
      
      .title {
        font-size: 18px;
        font-weight: 600;
        font-family:'Franklin Gothic Medium', 'Arial Narrow', Arial, sans-serif;
      }
    }
  }

  .main{
    box-sizing: border-box;
    flex: 1;
    width: 100%;
    margin-top: 15px;
    background-color: #fff;
    padding: 10px;

    .header {
      display: flex;
      height: 50px;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
  }
}


</style>
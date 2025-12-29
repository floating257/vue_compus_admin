<script lang="ts" setup>
// 官方插件生态区域


// 写入的组件


// 开发逻辑代码
const tableData = [
 {
  id: 1,
  number: 202220260001,
  name: '张三',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  teacher: '小智老师',
 },
 {
  id: 2,
  number: 202220260002,
  name: '李四',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  teacher: '小智老师',
 },
 {
  id: 3,
  number: 202220260003,
  name: '王五',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  teacher: '小智老师',
 },
 {
  id: 4,
  number: 202220260004,
  name: '赵六',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  teacher: '小智老师',
 },
 {
  id: 5,
  number: 202220260005,
  name: '龙七',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  teacher: '小智老师',
 },
 {
  id: 6,
  number: 202220260006,
  name: '子豪',
  sex: '男',
  age: 20,
  professional: '2022级土木工程3班',
  teacher: '小智老师',
 }
]
</script>


<template>
  <div class="home">
    <div class="nav">
     <!-- <el-row gutter="20">
      <el-col :span="6"><div class="item" style="height: 30px; background-color: chocolate;">item1</div></el-col>
      <el-col :span="6"><div class="item" style="height: 30px; background-color: chocolate;">item1</div></el-col>
      <el-col :span="6"><div class="item" style="height: 30px; background-color: chocolate;">item1</div></el-col>
      <el-col :span="6"><div class="item" style="height: 30px; background-color: chocolate;">item1</div></el-col>
     </el-row> -->
    </div>
    <div class="main">
      <h3>学生信息管理</h3>
      <div class="table">
        <el-table :data="tableData" border style="width: 100%">
          <el-table-column type="selection" width="55" />
          <el-table-column prop="number" label="学号" width="180" />
          <el-table-column prop="name" label="姓名" width="180" />
          <el-table-column prop="sex" label="性别"  width="180" />
          <el-table-column prop="age" label="年龄"  width="180" />
          <el-table-column prop="professional" label="专业"  width="180" />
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
    width: 100%;
    height: 100px;
    background-color: #fff;
  }

  .main{
    box-sizing: border-box;
    flex: 1;
    width: 100%;
    margin-top: 15px;
    background-color: #fff;
    padding: 10px;
  }
}


.grid-content {
  border-radius: 4px;
  min-height: 36px;
}
</style>
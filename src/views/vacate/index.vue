<template>
 <div class="vacate">
  <div class="nav">
   <el-row :gutter="20">
    <el-col :span="4">
      <div>
        姓名:<el-input placeholder="请输入姓名" />
      </div>
    </el-col>
    <el-col :span="4">
      <div>请假类型:  
        <el-select
          v-model="value"
          clearable
          placeholder="请选择请假类型"
          style="width: 240px"
          >
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </div>
    </el-col>
    <el-col :span="4">
      <div>是否外出:  
        <el-select
          v-model="outValue"
          clearable
          style="width: 240px"
          >
          <el-option
            v-for="item in outOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </div>
    </el-col>
    <el-col :span="4">
      <div>审核状态:  
        <el-select
          v-model="outValue"
          clearable
          style="width: 240px"
          >
          <el-option
            v-for="item in outOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </div>
    </el-col>
    <el-col :span="4">
      <el-button type="primary" :icon="Search">搜索</el-button>
      <el-button type="default" :icon="RefreshRight">重置</el-button>
    </el-col>
   </el-row>
  </div>
  <div class="main">
    <div class="header">
    <div class="title">请假管理</div>
    </div>
    <div class="table">
      <el-table :data="tableData" border style="width: 100%">
        <el-table-column type="selection"  width="55" />
        <el-table-column prop="date" label="创建时间" width="180" />
        <el-table-column prop="name" label="姓名" width="180" />
        <el-table-column label="请假类型" />
        <el-table-column label="请假具体说明" />
        <el-table-column label="是否外出" />
        <el-table-column label="外出地点" />
        <el-table-column label="联系方式"  />
        <el-table-column  label="审核状态" />
        <el-table-column prop="Time" label="请假时间" />
      </el-table>
    </div>
  </div>
 </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

// 写入的组件
import { Search , RefreshRight} from '@element-plus/icons-vue';

const tableData = [
  {
    date: '2016-05-03',
    name: 'Tom',
    address: 'No. 189, Grove St, Los Angeles',
  }
]

const value = ref('')
const options = [
  {
    value: 'Option1',
    label: '类型1',
  },
  {
    value: 'Option2',
    label: '类型2',
  },
  {
    value: 'Option3',
    label: 'Option3',
  },
  {
    value: 'Option4',
    label: 'Option4',
  },
  {
    value: 'Option5',
    label: 'Option5',
  },
]

const outValue =ref("是")
const outOptions = [
  {
    value: 1,
    label:"是"
  },
  {
    value: 2,
    label:"否"
  }
]

</script>

<style lang="less" scoped>
.vacate{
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
      
     cursor: alias;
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
    .table{
      width: 100%;
    }
  }
}
</style>
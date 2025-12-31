<script lang="ts" setup>
// 官方插件生态区域
import { reactive, ref } from 'vue';

// 写入的组件


// 1.头部操作输入框

// 1.1 控制添加学生弹框

// 1.2 添加学生表单信息

// 开发逻辑代码
interface User {
  date: string
  name: string
  address: string
}
const tableData: User[] = [
  {
    date: '2016-05-04',
    name: 'Aleyna Kutzner',
    address: 'Lohrbergstr. 86c, Süd Lilli, Saarland',
  },
  {
    date: '2016-05-03',
    name: 'Helen Jacobi',
    address: '760 A Street, South Frankfield, Illinois',
  },
  {
    date: '2016-05-02',
    name: 'Brandon Deckert',
    address: 'Arnold-Ohletz-Str. 41a, Alt Malinascheid, Thüringen',
  },
  {
    date: '2016-05-01',
    name: 'Margie Smith',
    address: '23618 Windsor Drive, West Ricardoview, Idaho',
  },
]
</script>


<template>
  <div class="home">
    <!-- 1.头部盒子 -->
    <div class="nav">
     <div class="option">
      <el-row>
         
      </el-row>
     </div>
    </div>
    <!-- 2.表格主体 -->
    <div class="main">
      <div class="header">
       
      </div>
      <div class="table">
        <el-table :data="tableData" border style="width: 100%">
          <el-table-column type="selection" width="55" />
          <el-table-column label="发布时间" width="120">
            <template #default="scope">{{ scope.row.date }}</template>
          </el-table-column>
          <el-table-column property="content" label="发布人" width="120" />
          <el-table-column
            property="address"
            label="发布内容"
            width="240"
            show-overflow-tooltip
          />
          <el-table-column property="img" label="发布图片" />
          <el-table-column property="address" label="评论数量" />
          <el-table-column property="address" label="点赞数量" />
          
          <el-table-column fixed="right" label="Operations" min-width="120">
            <template #default>
              <el-button link type="primary" size="small">
                Detail
              </el-button>
              <el-button link type="primary" size="small">Edit</el-button>
            </template>
          </el-table-column>
        </el-table>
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
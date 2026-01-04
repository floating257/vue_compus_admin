<script lang="ts" setup>
// 官方插件生态区域
import { useRouter } from 'vue-router';

// 写入的组件


// 开发逻辑代码
const router = useRouter()
</script>



<template>
  <div class="slider">
    <div class="item" @click="router.push('/index')">首页</div>
    <div class="item" @click="router.push('/student')">学生管理</div>
    <div class="item" @click="router.push('/forum')">论坛管理</div>
    <div class="item" @click="router.push('/vacate')">请假管理</div>
    <div class="item">问卷发布</div>
  </div>
</template>

<style lang="less" scoped>
 .slider{
  width: 200px;
  
  .item{
    width: 200px;
    text-align: center;
    height: 40px;
    line-height: 40px;
    margin-top: 10px;
    // background-color: chartreuse;
  }
  .item:first-child{
    margin-top: 0;
  }


  .item:hover{
    border: 1px solid #ccc;
    color: white;
    background-color: burlywood;
    cursor: pointer;
  }
 }
 


</style>
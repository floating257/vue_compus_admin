<script lang="ts" setup>
// 官方插件生态区域
import { onMounted, reactive, ref } from 'vue';

// 写入的组件

// 1.头部操作输入框

// 1.1 控制添加学生弹框

// 1.2 添加学生表单信息

const boxRef = ref(null)
// 开发逻辑代码


onMounted(()=>{

})

</script>


<template>
  <div class="home">
    <!-- 2.表格主体 -->
    <div class="box" ref="boxRef">
      我是box
    </div>
    <!-- 3.添加学生弹框 -->
    
  </div>
</template>

<style lang="less" scoped>
.home{
  height: 100%;
  padding: 10px;
}


</style>
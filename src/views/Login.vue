<script setup lang="ts">
import { reactive } from 'vue';
import { LoginApi } from '@/api/login';
import router from '@/router';


const loginForm = reactive({
  account: "",
  password: ""
})

const handleLogin = async () => {
  try {
    const res = await LoginApi(loginForm)
    if(res.code === 1000){
     router.push('/')
    }
  
  } catch (error) {
    console.error('登录失败:', error);
  }
}


</script>

<template>
  <div class="login">
    <div class="content">
      <div class="header">
        <div class="title">校园服务管理后台</div>
        <div class="welcome">欢迎回来</div>
      </div>
      <div class="form">
        <el-form :model="loginForm" label-width="auto">
          <el-form-item>
            用户名: <el-input v-model="loginForm.account" style="width: 200px;" />
          </el-form-item>
          <el-form-item>
            密 码： <el-input v-model="loginForm.password" style="width: 200px;" />
          </el-form-item>
          <el-button 
            type="primary" 
            style="width: 240px;"
            @click="handleLogin" 
            >登录
          </el-button>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.login {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  // background-color: rgba(140, 214, 130, 0.863);
}
.content {
  width: 600px;
  height: 400px;
  border: 1px solid orange;

  .header{
    height: 80px;
    // background-color: aqua;
    .title {
      padding-top: 20px;
      font-size: 24px;
      text-align: center;
    }
    .welcome {
      margin-top: 10px;
      text-align: center;
      color: deeppink;
    }
  }

  .form{
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 20px;
    height: 300px;
    // background-color: aquamarine;
  }

}
</style>

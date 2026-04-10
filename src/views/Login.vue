<script setup lang="ts">
import { reactive, ref } from 'vue'
import { LoginApi } from '@/api/login'
import router from '@/router'
import { User, Lock, School } from '@element-plus/icons-vue'
import message from '@/utils/message'
import { setAdminInfo, setAdminToken } from '@/utils/auth'

const loginForm = reactive({
  account: '',
  password: ''
})

const loading = ref(false)

const handleLogin = async () => {
  if (!loginForm.account || !loginForm.password) {
    message.warning('请输入用户名和密码')
    return
  }

  loading.value = true
  try {
    const res = await LoginApi(loginForm)
    if (res.code === 1000) {
      const { token, adminInfo } = res.data || {}

      if (!token) {
        message.error('登录成功，但未获取到登录凭证')
        return
      }

      setAdminToken(token)
      if (adminInfo) {
        setAdminInfo(adminInfo)
      }

      message.success('登录成功')
      setTimeout(() => {
        router.push('/')
      }, 500)
    } else {
      message.error(res.message || '登录失败，请检查用户名和密码')
    }
  } catch (error) {
    console.error('登录失败:', error)
    message.error('登录失败，请检查网络连接或联系管理员')
  } finally {
    loading.value = false
  }
}

// 按回车键登录
const handleKeyup = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    handleLogin()
  }
}
</script>

<template>
  <div class="login">
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <div class="logo">
            <el-icon :size="48" color="#409EFF">
              <School />
            </el-icon>
          </div>
          <h1 class="title">校园服务管理后台</h1>
          <p class="subtitle">Campus Management System</p>
        </div>

        <div class="login-form">
          <el-form :model="loginForm" size="large">
            <el-form-item>
              <el-input
                v-model="loginForm.account"
                placeholder="请输入用户名"
                :prefix-icon="User"
                clearable
                @keyup="handleKeyup"
              />
            </el-form-item>
            <el-form-item>
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                :prefix-icon="Lock"
                show-password
                @keyup="handleKeyup"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                class="login-button"
                :loading="loading"
                @click="handleLogin"
              >
                {{ loading ? '登录中...' : '登 录' }}
              </el-button>
            </el-form-item>
          </el-form>

          <div class="login-tips">
            <el-text type="info" size="small">默认账号：admin / 123456</el-text>
          </div>
        </div>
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
  background: #f5f7fa;

  .login-container {
    width: 100%;
    max-width: 420px;
    padding: 20px;

    .login-card {
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
      padding: 48px 40px;

      .login-header {
        text-align: center;
        margin-bottom: 40px;

        .logo {
          margin-bottom: 20px;
        }

        .title {
          font-size: 24px;
          font-weight: 600;
          color: #303133;
          margin: 0 0 8px 0;
        }

        .subtitle {
          font-size: 13px;
          color: #909399;
          margin: 0;
          letter-spacing: 1px;
        }
      }

      .login-form {
        .el-form-item {
          margin-bottom: 20px;

          :deep(.el-input__wrapper) {
            padding: 10px 12px;
            box-shadow: 0 0 0 1px #dcdfe6 inset;
            
            &:hover {
              box-shadow: 0 0 0 1px #c0c4cc inset;
            }

            &.is-focus {
              box-shadow: 0 0 0 1px #409eff inset;
            }
          }
        }

        .login-button {
          width: 100%;
          height: 44px;
          font-size: 15px;
          margin-top: 10px;
        }

        .login-tips {
          margin-top: 24px;
          text-align: center;
          padding: 12px;
          background: #f4f4f5;
          border-radius: 4px;
        }
      }
    }
  }
}
</style>

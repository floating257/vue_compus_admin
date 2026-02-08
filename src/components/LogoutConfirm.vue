<template>
  <el-dialog
    v-model="visible"
    title="退出登录"
    width="420px"
    :append-to-body="true"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="logout-confirm-dialog"
  >
    <div class="logout-confirm-content">
      <div class="logout-icon">
        <el-icon :size="60" color="#E6A23C">
          <SwitchButton />
        </el-icon>
      </div>
      <div class="message">
        <p class="main-text">确定要退出登录吗？</p>
        <p class="sub-text">退出后需要重新登录才能访问系统</p>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel" size="large">取消</el-button>
        <el-button type="primary" @click="handleConfirm" size="large">确定退出</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { SwitchButton } from '@element-plus/icons-vue'

interface Props {
  modelValue: boolean
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(false)

watch(() => props.modelValue, (val) => {
  visible.value = val
})

watch(visible, (val) => {
  emit('update:modelValue', val)
})

const handleConfirm = () => {
  emit('confirm')
  visible.value = false
}

const handleCancel = () => {
  emit('cancel')
  visible.value = false
}
</script>

<style lang="less" scoped>
.logout-confirm-dialog {
  :deep(.el-dialog__header) {
    padding: 20px 20px 10px;
    border-bottom: 1px solid #ebeef5;
    
    .el-dialog__title {
      font-size: 18px;
      font-weight: 600;
      color: #303133;
    }
  }

  :deep(.el-dialog__body) {
    padding: 40px 30px;
  }

  :deep(.el-dialog__footer) {
    padding: 15px 20px 20px;
    border-top: 1px solid #ebeef5;
  }

  .logout-confirm-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 25px;

    .logout-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
      animation: pulse 2s ease-in-out infinite;
    }

    .message {
      text-align: center;

      .main-text {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 10px 0;
      }

      .sub-text {
        font-size: 14px;
        color: #909399;
        margin: 0;
        line-height: 1.6;
      }
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: center;
    gap: 15px;

    .el-button {
      min-width: 110px;
      font-weight: 500;
    }
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(230, 162, 60, 0.4);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 0 10px rgba(230, 162, 60, 0);
  }
}
</style>


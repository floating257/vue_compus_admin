<template>
  <el-dialog
    v-model="visible"
    title="删除确认"
    width="450px"
    :append-to-body="true"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="delete-confirm-dialog"
  >
    <div class="delete-confirm-content">
      <div class="warning-icon">
        <el-icon :size="50" color="#E6A23C">
          <WarningFilled />
        </el-icon>
      </div>
      <div class="message">
        {{ message }}
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel" size="large">取消</el-button>
        <el-button type="danger" @click="handleConfirm" size="large">确定删除</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'

interface Props {
  modelValue: boolean
  message: string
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
.delete-confirm-dialog {
  :deep(.el-dialog__header) {
    padding: 20px 20px 10px;
    border-bottom: 1px solid #ebeef5;
  }

  :deep(.el-dialog__body) {
    padding: 30px 20px;
  }

  :deep(.el-dialog__footer) {
    padding: 15px 20px 20px;
    border-top: 1px solid #ebeef5;
  }

  .delete-confirm-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;

    .warning-icon {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .message {
      font-size: 16px;
      color: #606266;
      text-align: center;
      line-height: 1.6;
      word-break: break-all;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: center;
    gap: 15px;

    .el-button {
      min-width: 100px;
    }
  }
}
</style>


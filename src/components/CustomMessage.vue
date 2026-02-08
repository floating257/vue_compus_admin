<template>
  <teleport to="body">
    <transition name="message-fade">
      <div v-if="visible" class="custom-message" :class="`custom-message--${type}`">
        <div class="custom-message__icon">
          <el-icon v-if="type === 'success'" :size="20"><CircleCheck /></el-icon>
          <el-icon v-if="type === 'warning'" :size="20"><Warning /></el-icon>
          <el-icon v-if="type === 'error'" :size="20"><CircleClose /></el-icon>
        </div>
        <div class="custom-message__content">{{ message }}</div>
        <div v-if="showClose" class="custom-message__close" @click="close">
          <el-icon :size="16"><Close /></el-icon>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { CircleCheck, Warning, CircleClose, Close } from '@element-plus/icons-vue'

interface Props {
  message: string
  type?: 'success' | 'warning' | 'error'
  duration?: number
  showClose?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'success',
  duration: 3000,
  showClose: true
})

const emit = defineEmits<{
  (e: 'close'): void
}>()

const visible = ref(false)
let timer: NodeJS.Timeout | null = null

const close = () => {
  visible.value = false
  if (timer) {
    clearTimeout(timer)
  }
  setTimeout(() => {
    emit('close')
  }, 300)
}

onMounted(() => {
  visible.value = true
  if (props.duration > 0) {
    timer = setTimeout(() => {
      close()
    }, props.duration)
  }
})
</script>

<style scoped lang="less">
.custom-message {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  min-width: 380px;
  padding: 15px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 9999;
  backdrop-filter: blur(10px);

  &__icon {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  &__content {
    flex: 1;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.5;
  }

  &__close {
    display: flex;
    align-items: center;
    cursor: pointer;
    opacity: 0.6;
    transition: opacity 0.3s;
    flex-shrink: 0;

    &:hover {
      opacity: 1;
    }
  }

  &--success {
    background-color: #f0f9ff;
    border: 1px solid #67c23a;

    .custom-message__icon,
    .custom-message__content,
    .custom-message__close {
      color: #67c23a;
    }
  }

  &--warning {
    background-color: #fdf6ec;
    border: 1px solid #e6a23c;

    .custom-message__icon,
    .custom-message__content,
    .custom-message__close {
      color: #e6a23c;
    }
  }

  &--error {
    background-color: #fef0f0;
    border: 1px solid #f56c6c;

    .custom-message__icon,
    .custom-message__content,
    .custom-message__close {
      color: #f56c6c;
    }
  }
}

.message-fade-enter-active,
.message-fade-leave-active {
  transition: all 0.3s ease;
}

.message-fade-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}

.message-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}
</style>


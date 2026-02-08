import { createApp } from 'vue'
import CustomMessage from '@/components/CustomMessage.vue'

interface MessageOptions {
  message: string
  type?: 'success' | 'warning' | 'error'
  duration?: number
  showClose?: boolean
}

export const showMessage = (options: MessageOptions) => {
  const container = document.createElement('div')
  document.body.appendChild(container)

  const app = createApp(CustomMessage, {
    ...options,
    onClose: () => {
      app.unmount()
      document.body.removeChild(container)
    }
  })

  app.mount(container)
}

export default {
  success: (message: string, duration = 2000) => {
    showMessage({ message, type: 'success', duration })
  },
  warning: (message: string, duration = 3000) => {
    showMessage({ message, type: 'warning', duration })
  },
  error: (message: string, duration = 3000) => {
    showMessage({ message, type: 'error', duration })
  }
}


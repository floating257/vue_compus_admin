import { createRouter, createWebHistory } from 'vue-router'
import { getAdminToken } from '@/utils/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { 
      path: '/login',
      component: () => import('@/views/Login.vue'),
    },
    {
      path: '/data-dashboard',
      component: () => import('@/views/DataDashboard.vue'),
      meta: { title: '数据看板', requiresAuth: true }
    },
    {
      path:'/',
      component: () => import('@/components/Layout/Layout.vue'),
      redirect:'/index',
      meta: { requiresAuth: true },
      children:[
        {
          path:'/index',
          component: () => import('@/views/index/index.vue')
        },
        {
          path:'/student',
          component: () => import('@/views/student/index.vue')
        },
        {
          path:'/forum',
          component: () => import('@/views/forum/index.vue')
        },
        {
          path:'/vacate',
          component: () => import('@/views/vacate/index.vue')
        },
        {
          path:'/questionnaire',
          component: () => import('@/views/questionnaire/index.vue')
        }
      ]
    }
  ],
})

router.beforeEach((to) => {
  const token = getAdminToken()

  if (to.path === '/login' && token) {
    return '/'
  }

  if (to.meta.requiresAuth && !token) {
    return '/login'
  }

  return true
})

export default router

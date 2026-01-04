import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { 
      path: '/login',
      component: () => import('@/views/Login.vue'),
    },
    {
      path:'/',
      component: () => import('@/components/Layout/Layout.vue'),
      redirect:'/index',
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
      ]
    }
  ],
})

export default router

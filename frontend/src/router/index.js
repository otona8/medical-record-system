import { createRouter, createWebHistory } from 'vue-router'
import { getToken, getUser } from '../utils/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/',
    component: () => import('../views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },
      {
        path: 'user',
        name: 'UserManage',
        component: () => import('../views/UserManage.vue'),
        meta: { title: '账号管理', icon: 'UserFilled', roles: ['admin'] }
      },
      {
        path: 'patient',
        name: 'PatientManage',
        component: () => import('../views/PatientManage.vue'),
        meta: { title: '患者管理', icon: 'Users' }
      },
      {
        path: 'record',
        name: 'RecordManage',
        component: () => import('../views/RecordManage.vue'),
        meta: { title: '病历管理', icon: 'Document' }
      },
      {
        path: 'patient-records',
        name: 'PatientRecords',
        component: () => import('../views/PatientRecords.vue'),
        meta: { title: '患者病历详情', icon: 'Notebook' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = getToken()
  if (to.path !== '/login' && !token) {
    return next('/login')
  }
  if (to.path === '/login' && token) {
    return next('/dashboard')
  }
  const user = getUser()
  if (to.meta.roles && user && !to.meta.roles.includes(user.role)) {
    return next('/dashboard')
  }
  next()
})

export default router

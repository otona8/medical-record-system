import axios from 'axios'
import { ElMessage } from 'element-plus'
import { getToken, removeToken } from './auth'

const request = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 15000
})

request.interceptors.request.use(
  config => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

request.interceptors.response.use(
  response => {
    const res = response.data
    if (res.code === 401) {
      removeToken()
      ElMessage.error(res.msg || '登录已过期')
      window.location.href = '/login'
      return Promise.reject(res)
    }
    return res
  },
  error => {
    ElMessage.error('网络请求失败，请检查后端服务是否启动')
    return Promise.reject(error)
  }
)

export default request

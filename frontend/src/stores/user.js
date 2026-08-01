import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getToken, setToken, removeToken, getUser, setUser } from '../utils/auth'
import request from '../utils/request'

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken())
  const user = ref(getUser())

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const username = computed(() => user.value?.username || '')

  async function login(username, password) {
    const res = await request.post('/login', { username, password })
    if (res.code === 200) {
      token.value = res.data.token
      user.value = res.data.user
      setToken(res.data.token)
      setUser(res.data.user)
    }
    return res
  }

  function logout() {
    token.value = null
    user.value = null
    removeToken()
  }

  return { token, user, isLoggedIn, isAdmin, username, login, logout }
})

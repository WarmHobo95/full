import { defineStore } from 'pinia'
import { authApi } from '@/api/auth.api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  }),
  getters: {
    isAuth: (s) => !!s.token,
    role: (s) => s.user?.role || null,
  },
  actions: {
    async login(email, password) {
      const data = await authApi.login(email, password)
      this.token = data.token
      this.user = data.user
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    },

    async register(name, email, phone, password) {
      const data = await authApi.register(name, email, phone, password)
      this.token = data.token
      this.user = data.user
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
    },

    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },

    async refreshMe() {
      if (!this.token) return
      const data = await authApi.me()
      this.user = data.user
      localStorage.setItem('user', JSON.stringify(data.user))
    },
  },
})

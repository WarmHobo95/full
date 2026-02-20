import { defineStore } from 'pinia'
import { usersApi } from '@/api/users.api'

export const useUsersStore = defineStore('users', {
  state: () => ({
    users: [],
    loading: false,
    error: '',
  }),
  actions: {
    async fetch() {
      this.loading = true
      this.error = ''
      try {
        this.users = await usersApi.list()
      } catch (e) {
        this.error = 'Не удалось загрузить пользователей'
      } finally {
        this.loading = false
      }
    },
    async setRole(id, role) {
      const user = await usersApi.updateRole(id, role)
      const idx = this.users.findIndex(u => u._id === id)
      if (idx >= 0) this.users[idx] = user
    },
    async deactivate(id) {
      const user = await usersApi.deactivate(id)
      const idx = this.users.findIndex(u => u._id === id)
      if (idx >= 0) this.users[idx] = user
    },
  },
})

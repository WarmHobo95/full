import { api } from './axios'

export const usersApi = {
  async list() {
    const { data } = await api.get('/users')
    return data.users
  },
  async updateRole(id, role) {
    const { data } = await api.put(`/users/${id}/role`, { role })
    return data.user
  },
  async deactivate(id) {
    const { data } = await api.put(`/users/${id}/deactivate`, {})
    return data.user
  },
}

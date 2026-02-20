import { api } from './axios'

export const authApi = {
  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    return data
  },

  async me() {
    const { data } = await api.get('/auth/me')
    return data
  },

  async register(name, email, phone, password) {
    const { data } = await api.post('/auth/register', { name, email, phone, password })
    return data
  },
}

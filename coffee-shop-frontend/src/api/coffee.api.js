import { api } from './axios'

export const coffeeApi = {
  async list() {
    const { data } = await api.get('/coffee')
    return data.coffees
  },
  async create(payload) {
    const { data } = await api.post('/coffee', payload)
    return data.coffee
  },
  async update(id, payload) {
    const { data } = await api.put(`/coffee/${id}`, payload)
    return data.coffee
  },
  async remove(id) {
    const { data } = await api.delete(`/coffee/${id}`)
    return data
  },
}

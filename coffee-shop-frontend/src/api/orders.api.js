import { api } from './axios'

export const ordersApi = {
  async create(payload) {
    const { data } = await api.post('/orders', payload)
    return data.order
  },
  async my() {
    const { data } = await api.get('/orders/my')
    return data.orders
  },
  async all() {
    const { data } = await api.get('/orders')
    return data.orders
  },
  async updateStatus(id, status) {
    const { data } = await api.put(`/orders/${id}/status`, { status })
    return data.order
  },
  async cancelMy(id) {
    const { data } = await api.put(`/orders/${id}/cancel`, {})
    return data.order
  },
}

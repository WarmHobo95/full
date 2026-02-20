import { defineStore } from 'pinia'
import { ordersApi } from '@/api/orders.api'

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    myOrders: [],
    allOrders: [],
    loading: false,
    error: '',
  }),
  actions: {
    async fetchMy() {
      this.loading = true
      this.error = ''
      try {
        this.myOrders = await ordersApi.my()
      } catch (e) {
        this.error = 'Не удалось загрузить ваши заказы'
      } finally {
        this.loading = false
      }
    },
    async fetchAll() {
      this.loading = true
      this.error = ''
      try {
        this.allOrders = await ordersApi.all()
      } catch (e) {
        this.error = 'Не удалось загрузить заказы'
      } finally {
        this.loading = false
      }
    },
    async create(payload) {
      return await ordersApi.create(payload)
    },
    async updateStatus(id, status) {
      return await ordersApi.updateStatus(id, status)
    },
    async cancelMy(id) {
      return await ordersApi.cancelMy(id)
    },
  },
})

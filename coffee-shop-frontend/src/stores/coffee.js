import { defineStore } from 'pinia'
import { coffeeApi } from '@/api/coffee.api'

export const useCoffeeStore = defineStore('coffee', {
  state: () => ({
    coffees: [],
    loading: false,
    error: '',
  }),
  actions: {
    async fetch() {
      this.loading = true
      this.error = ''
      try {
        this.coffees = await coffeeApi.list()
      } catch (e) {
        this.error = 'Не удалось загрузить меню'
      } finally {
        this.loading = false
      }
    },
  },
})

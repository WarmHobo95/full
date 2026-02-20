import { defineStore } from 'pinia'

export const useSnackbarStore = defineStore('snackbar', {
  state: () => ({
    open: false,
    text: '',
    color: 'success',
    timeout: 2500,
  }),
  actions: {
    show(text, color = 'success', timeout = 2500) {
      this.text = text
      this.color = color
      this.timeout = timeout
      this.open = true
    },
  },
})

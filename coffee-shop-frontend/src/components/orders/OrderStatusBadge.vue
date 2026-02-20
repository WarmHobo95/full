<script setup>
import { STATUS_RU } from '@/config/dicts'

const props = defineProps({
  status: { type: String, default: '' },
})

const colorByStatus = {
  pending: 'grey',
  confirmed: 'info',
  preparing: 'warning',
  ready: 'success',
  completed: 'primary',
  cancelled: 'error',
}
</script>

<template>
  <v-chip size="small" label :color="colorByStatus[status] || 'grey'">
    {{ STATUS_RU[status] || status }}
  </v-chip>
</template>

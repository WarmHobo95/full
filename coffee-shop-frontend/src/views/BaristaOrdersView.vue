<script setup>
import { onMounted } from 'vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import OrdersTable from '@/components/orders/OrdersTable.vue'
import { useOrdersStore } from '@/stores/orders'
import { useSnackbarStore } from '@/stores/snackbar'

const orders = useOrdersStore()
const snack = useSnackbarStore()

onMounted(() => orders.fetchAll())

async function changeStatus({ id, status }) {
  try {
    await orders.updateStatus(id, status)
    snack.show('Статус обновлён', 'success')
    await orders.fetchAll()
  } catch (e) {
    snack.show('Не удалось обновить статус', 'error')
  }
}
</script>

<template>
  <PageTitle title="Заказы (бариста)">
    <v-btn variant="tonal" :loading="orders.loading" @click="orders.fetchAll()">Обновить</v-btn>
  </PageTitle>

  <v-alert v-if="orders.error" type="error" variant="tonal" class="mb-4">{{ orders.error }}</v-alert>

  <OrdersTable
    :orders="orders.allOrders"
    :loading="orders.loading"
    :can-edit-status="true"
    @statusChange="changeStatus"
  />
</template>

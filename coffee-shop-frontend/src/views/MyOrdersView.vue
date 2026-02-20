<script setup>
import { onMounted } from 'vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import OrdersTable from '@/components/orders/OrdersTable.vue'
import { useOrdersStore } from '@/stores/orders'
import { useSnackbarStore } from '@/stores/snackbar'

const orders = useOrdersStore()
const snack = useSnackbarStore()

onMounted(() => orders.fetchMy())

async function cancel(id) {
  try {
    await orders.cancelMy(id)
    snack.show('Заказ отменён', 'success')
    await orders.fetchMy()
  } catch (e) {
    snack.show('Не удалось отменить заказ', 'error')
  }
}
</script>

<template>
  <PageTitle title="Мои заказы">
    <v-btn variant="tonal" :loading="orders.loading" @click="orders.fetchMy()">Обновить</v-btn>
  </PageTitle>

  <v-alert v-if="orders.error" type="error" variant="tonal" class="mb-4">{{ orders.error }}</v-alert>

  <OrdersTable
    :orders="orders.myOrders"
    :loading="orders.loading"
    :can-edit-status="false"
    @cancel="cancel"
  />
</template>

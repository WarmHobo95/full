<script setup>
import { computed, ref } from 'vue'
import OrderStatusBadge from './OrderStatusBadge.vue'
import { STATUS_RU, SIZE_RU } from '@/config/dicts'

const props = defineProps({
  orders: { type: Array, default: () => [] },
  canEditStatus: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})

const confirmOpen = ref(false)
const confirmId = ref(null)
const confirmNumber = ref(null)

function askCancel(order) {
  confirmId.value = order._id
  confirmNumber.value = order.orderNumber
  confirmOpen.value = true
}

function confirmCancel() {
  if (!confirmId.value) return
  emit('cancel', confirmId.value)
  confirmOpen.value = false
  confirmId.value = null
  confirmNumber.value = null
}

const emit = defineEmits(['statusChange', 'cancel'])

const q = ref('')
const tab = ref('active') // active | completed | cancelled | all

// Подфильтр внутри вкладки "Активные"
const activeStatus = ref('all') // all | pending | confirmed | preparing | ready

const ACTIVE_STATUSES = ['pending', 'confirmed', 'preparing', 'ready']

const headers = computed(() => {
  const base = [
    { title: '#', key: 'orderNumber', sortable: true },
    { title: 'Создан', key: 'createdAt', sortable: true },
    { title: 'Получение', key: 'pickupTime', sortable: true },
    { title: 'Состав', key: 'items', sortable: false },
    { title: 'Комментарий', key: 'comment', sortable: false },
    { title: 'Сумма', key: 'totalPrice', sortable: true },
    { title: 'Статус', key: 'status', sortable: true },
  ]
  base.push({ title: props.canEditStatus ? 'Управление' : 'Действия', key: 'actions', sortable: false })
  return base
})

const statusSelectItems = [
  { title: STATUS_RU.pending, value: 'pending' },
  { title: STATUS_RU.confirmed, value: 'confirmed' },
  { title: STATUS_RU.preparing, value: 'preparing' },
  { title: STATUS_RU.ready, value: 'ready' },
  { title: STATUS_RU.completed, value: 'completed' },
  { title: STATUS_RU.cancelled, value: 'cancelled' },
]

// Вкладки сверху
const counts = computed(() => {
  const all = props.orders || []
  return {
    active: all.filter((o) => ACTIVE_STATUSES.includes(o.status)).length,
    completed: all.filter((o) => o.status === 'completed').length,
    cancelled: all.filter((o) => o.status === 'cancelled').length,
    all: all.length,
  }
})

// Чипы внутри "Активные"
const activeCounts = computed(() => {
  const all = (props.orders || []).filter((o) => ACTIVE_STATUSES.includes(o.status))
  return {
    all: all.length,
    pending: all.filter((o) => o.status === 'pending').length,
    confirmed: all.filter((o) => o.status === 'confirmed').length,
    preparing: all.filter((o) => o.status === 'preparing').length,
    ready: all.filter((o) => o.status === 'ready').length,
  }
})

const activeStatusItems = computed(() => ([
  { title: `Все активные`, value: 'all', count: activeCounts.value.all },
  { title: STATUS_RU.pending, value: 'pending', count: activeCounts.value.pending },
  { title: STATUS_RU.confirmed, value: 'confirmed', count: activeCounts.value.confirmed },
  { title: STATUS_RU.preparing, value: 'preparing', count: activeCounts.value.preparing },
  { title: STATUS_RU.ready, value: 'ready', count: activeCounts.value.ready },
]))

function sizeRu(sizeKey) {
  return SIZE_RU[sizeKey] || sizeKey
}

function itemsSummary(order) {
  const items = order.items || []
  return items
    .map((it) => `${it.coffee?.name || 'coffee'} (${sizeRu(it.size || 'medium')}) x${it.quantity}`)
    .join(', ')
}

function searchableText(order) {
  const parts = [
    String(order.orderNumber ?? ''),
    String(order.status ?? ''),
    String(order.totalPrice ?? ''),
    String(order.comment ?? ''),
    itemsSummary(order),
  ]
  return parts.join(' ').toLowerCase()
}

function tabMatches(order) {
  if (tab.value === 'all') return true
  if (tab.value === 'completed') return order.status === 'completed'
  if (tab.value === 'cancelled') return order.status === 'cancelled'

  // tab=active
  if (!ACTIVE_STATUSES.includes(order.status)) return false

  // подфильтр внутри активных
  if (activeStatus.value === 'all') return true
  return order.status === activeStatus.value
}

const filteredOrders = computed(() => {
  const query = q.value.trim().toLowerCase()
  return (props.orders || []).filter((o) => {
    if (!tabMatches(o)) return false
    if (!query) return true
    return searchableText(o).includes(query)
  })
})
</script>

<template>
  <v-card rounded="lg" elevation="2">
    <v-card-title class="d-flex align-center ga-3 flex-wrap">
      <div class="text-subtitle-1">Заказы</div>

      <v-spacer />

      <v-text-field
        v-model="q"
        label="Поиск (номер, напиток, комментарий)"
        prepend-inner-icon="mdi-magnify"
        hide-details
        density="comfortable"
        style="max-width: 420px"
      />
    </v-card-title>

    <!-- Верхние вкладки -->
    <div class="px-4 pb-2">
      <v-tabs v-model="tab" color="primary" grow>
        <v-tab value="active">
          Активные
          <v-chip class="ml-2" size="small" label variant="tonal" color="primary">{{ counts.active }}</v-chip>
        </v-tab>

        <v-tab value="completed">
          Завершённые
          <v-chip class="ml-2" size="small" label variant="tonal" color="primary">{{ counts.completed }}</v-chip>
        </v-tab>

        <v-tab value="cancelled">
          Отменённые
          <v-chip class="ml-2" size="small" label variant="tonal" color="primary">{{ counts.cancelled }}</v-chip>
        </v-tab>

        <v-tab value="all">
          Все
          <v-chip class="ml-2" size="small" label variant="tonal" color="primary">{{ counts.all }}</v-chip>
        </v-tab>
      </v-tabs>
    </div>

    <v-card-text class="pt-0">
<div v-if="tab === 'active' && canEditStatus" class="mb-3">
  <v-chip-group v-model="activeStatus" mandatory filter column>
    <v-chip
      v-for="s in activeStatusItems"
      :key="s.value"
      :value="s.value"
      label
      variant="tonal"
      color="primary"
    >
      {{ s.title }}
      <v-chip class="ml-2" size="x-small" label variant="text">{{ s.count }}</v-chip>
    </v-chip>
  </v-chip-group>
</div>


      <v-data-table
        :headers="headers"
        :items="filteredOrders"
        :loading="loading"
        loading-text="Загрузка заказов..."
        items-per-page="10"
        class="elevation-0"
      >
<template #no-data>
  <v-empty-state
    icon="mdi-receipt-text-outline"
    title="Ничего не найдено"
    text="Попробуй сменить вкладку, фильтры или очистить поиск."
  >
    <template #actions>
      <v-btn variant="tonal" @click="q = ''; tab = 'active'; activeStatus = 'all'">
        Сбросить фильтры
      </v-btn>
    </template>
  </v-empty-state>
</template>


        <template #item.createdAt="{ item }">
          {{ new Date(item.createdAt).toLocaleString() }}
        </template>

        <template #item.pickupTime="{ item }">
          {{ new Date(item.pickupTime).toLocaleString() }}
        </template>

        <template #item.items="{ item }">
          <v-tooltip location="top" :text="itemsSummary(item)">
            <template #activator="{ props: tp }">
              <span v-bind="tp" class="text-truncate d-inline-block" style="max-width: 320px">
                {{ itemsSummary(item) }}
              </span>
            </template>
          </v-tooltip>
        </template>

        <template #item.comment="{ item }">
          <v-tooltip location="top" :text="item.comment || '—'">
            <template #activator="{ props: tp }">
              <span v-bind="tp" class="text-truncate d-inline-block" style="max-width: 260px">
                {{ item.comment || '—' }}
              </span>
            </template>
          </v-tooltip>
        </template>

        <template #item.totalPrice="{ item }">
          {{ item.totalPrice }} ₽
        </template>

        <template #item.status="{ item }">
          <OrderStatusBadge :status="item.status" />
        </template>

        <template #item.actions="{ item }">
          <div v-if="canEditStatus" style="max-width: 220px">
            <v-select
              :items="statusSelectItems"
              item-title="title"
              item-value="value"
              density="compact"
              variant="outlined"
              hide-details
              :model-value="item.status"
              @update:modelValue="emit('statusChange', { id: item._id, status: $event })"
            />
          </div>

          <div v-else>
            <v-btn
              size="small"
              variant="text"
              color="error"
              :disabled="!(item.status === 'pending' || item.status === 'confirmed')"
              @click="askCancel(item)"
            >
              Отменить
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card-text>
    <v-dialog v-model="confirmOpen" max-width="420" persistent>
  <v-card rounded="lg">
    <v-card-title>Отменить заказ?</v-card-title>
    <v-card-text>
      Заказ №{{ confirmNumber }} будет отменён. Продолжить?
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn variant="text" @click="confirmOpen = false">Нет</v-btn>
      <v-btn color="error" variant="flat" @click="confirmCancel">Да, отменить</v-btn>
    </v-card-actions>
  </v-card>
</v-dialog>

  </v-card>
</template>

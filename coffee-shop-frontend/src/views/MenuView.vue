<script setup>
import { computed, onMounted, ref } from 'vue'
import { useCoffeeStore } from '@/stores/coffee'
import { useAuthStore } from '@/stores/auth'

import PageTitle from '@/components/ui/PageTitle.vue'
import CoffeeList from '@/components/coffee/CoffeeList.vue'
import OrderCreateDialog from '@/components/orders/OrderCreateDialog.vue'

const coffeeStore = useCoffeeStore()
const auth = useAuthStore()

const dialog = ref(false)
const selectedCoffee = ref(null)

onMounted(() => coffeeStore.fetch())

const hasCoffees = computed(() => (coffeeStore.coffees?.length || 0) > 0)

function onPreorder(coffee) {
  selectedCoffee.value = coffee
  dialog.value = true
}
</script>

<template>
  <PageTitle title="Меню" subtitle="Выбери напиток и сделай предзаказ">
    <v-btn variant="tonal" :loading="coffeeStore.loading" @click="coffeeStore.fetch()">
      Обновить
    </v-btn>
  </PageTitle>

  <v-alert v-if="coffeeStore.error" type="error" variant="tonal" class="mb-4">
    {{ coffeeStore.error }}
  </v-alert>

  <v-alert v-if="!auth.isAuth" type="info" variant="tonal" class="mb-4">
    Чтобы оформить предзаказ, войди в аккаунт.
  </v-alert>

  <!-- Loading skeleton -->
  <template v-if="coffeeStore.loading">
    <v-row>
      <v-col v-for="i in 8" :key="i" cols="12" sm="6" md="4" lg="3">
        <v-skeleton-loader type="card" />
      </v-col>
    </v-row>
  </template>

  <!-- Empty state -->
<v-empty-state
  v-else-if="!hasCoffees"
  icon="mdi-coffee-off"
  title="Пока нет напитков"
  text="Пока пусто.."
>
  <template #actions>
    <v-btn color="primary" variant="flat" @click="coffeeStore.fetch()">
      Обновить
    </v-btn>
  </template>
</v-empty-state>


  <!-- Content -->
  <CoffeeList v-else :coffees="coffeeStore.coffees" @preorder="onPreorder" />

  <OrderCreateDialog v-model="dialog" :coffee="selectedCoffee" @created="() => {}" />
</template>

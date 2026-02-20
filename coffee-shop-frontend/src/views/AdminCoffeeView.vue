<script setup>
import { computed, onMounted, ref } from 'vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import { useCoffeeStore } from '@/stores/coffee'
import { coffeeApi } from '@/api/coffee.api'
import CoffeeEditorDialog from '@/components/admin/CoffeeEditorDialog.vue'

const coffeeStore = useCoffeeStore()

const dialog = ref(false)
const editing = ref(null)

onMounted(() => coffeeStore.fetch())

const coffees = computed(() => coffeeStore.coffees)

function openCreate() {
  editing.value = null
  dialog.value = true
}

function openEdit(c) {
  editing.value = c
  dialog.value = true
}

async function save(payload) {
  if (editing.value) {
    await coffeeApi.update(editing.value._id, payload)
  } else {
    await coffeeApi.create(payload)
  }
  dialog.value = false
  await coffeeStore.fetch()
}

async function remove(c) {
  if (!confirm(`Удалить "${c.name}"?`)) return
  await coffeeApi.remove(c._id)
  await coffeeStore.fetch()
}
</script>

<template>
  <PageTitle title="Админ: меню">
    <v-btn color="primary" @click="openCreate">Добавить</v-btn>
    <v-btn class="ml-2" variant="tonal" :loading="coffeeStore.loading" @click="coffeeStore.fetch()">Обновить</v-btn>
  </PageTitle>

  <v-alert v-if="coffeeStore.error" type="error" variant="tonal" class="mb-4">{{ coffeeStore.error }}</v-alert>

  <v-table>
    <thead>
      <tr>
        <th>Название</th>
        <th>Цена</th>
        <th>Категория</th>
        <th>Размер</th>
        <th>Доступен</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="c in coffees" :key="c._id">
        <td>{{ c.name }}</td>
        <td>{{ c.price }} ₽</td>
        <td>{{ c.category }}</td>
        <td>{{ c.size }}</td>
        <td>
          <v-chip size="small" label :color="c.isAvailable ? 'success' : 'warning'">
            {{ c.isAvailable ? 'Да' : 'Нет' }}
          </v-chip>
        </td>
        <td class="text-right">
          <v-btn size="small" variant="text" @click="openEdit(c)">Редактировать</v-btn>
          <v-btn size="small" variant="text" color="error" @click="remove(c)">Удалить</v-btn>
        </td>
      </tr>
    </tbody>
  </v-table>

  <CoffeeEditorDialog v-model="dialog" :coffee="editing" @save="save" />
</template>

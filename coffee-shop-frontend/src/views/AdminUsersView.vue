<script setup>
import { onMounted } from 'vue'
import PageTitle from '@/components/ui/PageTitle.vue'
import { useUsersStore } from '@/stores/users'

const usersStore = useUsersStore()

onMounted(() => usersStore.fetch())

const roles = ['user', 'barista', 'admin']

async function setRole(id, role) {
  await usersStore.setRole(id, role)
}

async function deactivate(id) {
  if (!confirm('Деактивировать пользователя?')) return
  await usersStore.deactivate(id)
}
</script>

<template>
  <PageTitle title="Админ: пользователи">
    <v-btn variant="tonal" :loading="usersStore.loading" @click="usersStore.fetch()">Обновить</v-btn>
  </PageTitle>

  <v-alert v-if="usersStore.error" type="error" variant="tonal" class="mb-4">{{ usersStore.error }}</v-alert>

  <v-table>
    <thead>
      <tr>
        <th>Имя</th>
        <th>Email</th>
        <th>Телефон</th>
        <th>Роль</th>
        <th>Активен</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="u in usersStore.users" :key="u._id">
        <td>{{ u.name }}</td>
        <td>{{ u.email }}</td>
        <td>{{ u.phone }}</td>
        <td style="min-width: 180px;">
          <v-select
            :items="roles"
            density="compact"
            variant="outlined"
            hide-details
            :model-value="u.role"
            @update:modelValue="setRole(u._id, $event)"
          />
        </td>
        <td>
          <v-chip size="small" label :color="u.isActive ? 'success' : 'error'">
            {{ u.isActive ? 'Да' : 'Нет' }}
          </v-chip>
        </td>
        <td class="text-right">
          <v-btn size="small" variant="text" color="error" :disabled="!u.isActive" @click="deactivate(u._id)">
            Деактивировать
          </v-btn>
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

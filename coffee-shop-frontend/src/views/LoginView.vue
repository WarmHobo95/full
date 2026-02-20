<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LoginForm from '@/components/auth/LoginForm.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const error = ref('')

async function handleSubmit({ email, password }) {
  error.value = ''
  try {
    await auth.login(email, password)
    const next = route.query.next ? String(route.query.next) : '/'
    router.push(next)
  } catch (e) {
    error.value = 'Не удалось войти (проверь логин/пароль)'
  }
}
</script>

<template>
  <v-card max-width="460" class="mx-auto">
    <v-card-title>Вход</v-card-title>
    <v-card-text>
      <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
      <LoginForm @submit="handleSubmit" />
    </v-card-text>
  </v-card>
</template>

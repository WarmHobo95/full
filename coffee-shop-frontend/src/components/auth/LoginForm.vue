<script setup>
import { ref } from 'vue'

const emit = defineEmits(['submit'])

const form = ref(null)
const email = ref('')
const password = ref('')

const emailRules = [
  (v) => !!v || 'Email обязателен',
  (v) => /.+@.+\..+/.test(v) || 'Некорректный email',
]

const passRules = [
  (v) => !!v || 'Пароль обязателен',
  (v) => String(v).length >= 6 || 'Минимум 6 символов',
]

async function onSubmit() {
  const res = await form.value?.validate()
  if (res?.valid) emit('submit', { email: email.value, password: password.value })
}
</script>

<template>
  <v-form ref="form" @submit.prevent="onSubmit">
    <v-text-field v-model="email" label="Email" :rules="emailRules" />
    <v-text-field v-model="password" label="Пароль" type="password" :rules="passRules" />

    <v-btn type="submit" color="primary" block>Войти</v-btn>

    <v-btn
      to="/register"
      variant="text"
      block
      class="mt-2"
    >
      Нет аккаунта? Зарегистрироваться
    </v-btn>
  </v-form>
</template>

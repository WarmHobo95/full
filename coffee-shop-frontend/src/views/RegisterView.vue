<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useSnackbarStore } from '@/stores/snackbar'

const router = useRouter()
const auth = useAuthStore()
const snack = useSnackbarStore()

const valid = ref(false)
const loading = ref(false)

const name = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const password2 = ref('')
const showPass = ref(false)
const showPass2 = ref(false)

const rules = {
  required: (v) => !!String(v || '').trim() || 'Обязательное поле',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()) || 'Некорректный email',
  min6: (v) => String(v || '').length >= 6 || 'Минимум 6 символов',
  match: () => password.value === password2.value || 'Пароли не совпадают',
}

function getAxiosMessage(err) {
  const data = err?.response?.data
  if (data?.message) return data.message
  const first = data?.errors?.[0]
  if (first?.msg) return first.msg
  return 'Не удалось зарегистрироваться'
}

async function submit() {
  if (!valid.value) return
  loading.value = true
  try {
    await auth.register(
      name.value.trim(),
      email.value.trim(),
      phone.value.trim(),
      password.value
    )
    snack.show('Аккаунт создан', 'success')
    router.push('/')
  } catch (e) {
    snack.show(getAxiosMessage(e), 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container class="py-6" style="max-width: 520px">
    <v-card rounded="lg" elevation="2">
      <v-card-title class="text-h6">Регистрация</v-card-title>

      <v-card-text>
        <v-form v-model="valid">
          <v-text-field
            v-model="name"
            label="Имя"
            variant="outlined"
            density="comfortable"
            :rules="[rules.required]"
          />

          <v-text-field
            v-model="email"
            label="Email"
            variant="outlined"
            density="comfortable"
            :rules="[rules.required, rules.email]"
          />

          <v-text-field
            v-model="phone"
            label="Телефон"
            variant="outlined"
            density="comfortable"
            placeholder="+7..."
            :rules="[rules.required]"
          />

          <v-text-field
            v-model="password"
            label="Пароль"
            :type="showPass ? 'text' : 'password'"
            :append-inner-icon="showPass ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPass = !showPass"
            variant="outlined"
            density="comfortable"
            :rules="[rules.required, rules.min6]"
          />

          <v-text-field
            v-model="password2"
            label="Повтори пароль"
            :type="showPass2 ? 'text' : 'password'"
            :append-inner-icon="showPass2 ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPass2 = !showPass2"
            variant="outlined"
            density="comfortable"
            :rules="[rules.required, rules.match]"
          />

          <v-btn
            block
            color="primary"
            variant="flat"
            :loading="loading"
            :disabled="!valid || loading"
            @click="submit"
          >
            Создать аккаунт
          </v-btn>

          <v-btn block class="mt-2" variant="text" to="/login">
            Уже есть аккаунт? Войти
          </v-btn>
        </v-form>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useTheme, useDisplay } from 'vuetify'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const theme = useTheme()
const { mdAndUp } = useDisplay()

// mobile drawer state
const mobileDrawer = ref(false)
// desktop rail state
const rail = ref(true)

const isDark = computed(() => theme.global.current.value.dark)

function toggleTheme () {
  theme.global.name.value = isDark.value ? 'coffeeLight' : 'coffeeDark'
}

const drawerModel = computed({
  get() {
    // on desktop keep drawer visible
    return mdAndUp.value ? true : mobileDrawer.value
  },
  set(v) {
    if (!mdAndUp.value) mobileDrawer.value = v
  },
})

const links = computed(() => {
  const role = auth.role
  const items = [{ title: 'Меню', to: '/', icon: 'mdi-coffee' }]

  if (auth.isAuth && role === 'user') items.push({ title: 'Мои заказы', to: '/my-orders', icon: 'mdi-receipt-text' })
  if (auth.isAuth && (role === 'barista' || role === 'admin')) items.push({ title: 'Заказы', to: '/barista/orders', icon: 'mdi-format-list-bulleted' })
  if (auth.isAuth && role === 'admin') items.push({ title: 'Админ: меню', to: '/admin/coffee', icon: 'mdi-coffee-outline' })
  if (auth.isAuth && role === 'admin') items.push({ title: 'Админ: пользователи', to: '/admin/users', icon: 'mdi-account-group' })

  return items
})

function logout () {
  auth.logout()
  if (route.path !== '/') router.push('/')
}
</script>

<template>
  <v-app>
    <!-- TOP BAR -->
    <v-app-bar
      color="surface"
      elevate-on-scroll
      height="64"
    >
      <template #prepend>
        <!-- Mobile: hamburger -->
        <v-app-bar-nav-icon v-if="!mdAndUp" @click="drawerModel = !drawerModel" />

        <!-- Desktop: rail toggle -->
        <v-btn v-else icon variant="text" @click="rail = !rail">
          <v-icon>{{ rail ? 'mdi-dock-left' : 'mdi-dock-right' }}</v-icon>
        </v-btn>
      </template>

      <v-app-bar-title class="font-weight-medium">
        Coffee Shop
        <span class="text-body-2 text-medium-emphasis d-none d-sm-inline">— предзаказ кофе</span>
      </v-app-bar-title>

      <v-spacer />

      <v-btn icon variant="text" @click="toggleTheme">
        <v-icon>{{ isDark ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
      </v-btn>

      <v-menu v-if="auth.isAuth" location="bottom end">
        <template #activator="{ props }">
          <v-btn v-bind="props" icon variant="text">
            <v-avatar size="32" color="primary">
              <span class="text-subtitle-2 text-white">
                {{ (auth.user?.name || 'U').slice(0, 1).toUpperCase() }}
              </span>
            </v-avatar>
          </v-btn>
        </template>

        <v-card min-width="260" rounded="lg">
          <v-card-text class="pb-2">
            <div class="text-subtitle-1">{{ auth.user?.name || 'Пользователь' }}</div>
            <div class="text-body-2 text-medium-emphasis">{{ auth.user?.email }}</div>
            <v-chip class="mt-2" size="small" label color="primary" variant="tonal">
              Роль: {{ auth.role }}
            </v-chip>
          </v-card-text>
          <v-divider />
          <v-card-actions>
            <v-btn block color="error" variant="text" @click="logout">Выйти</v-btn>
          </v-card-actions>
        </v-card>
      </v-menu>

      <v-btn v-else to="/login" variant="flat" color="primary">
        Войти
      </v-btn>
    </v-app-bar>
    <!-- v-app-bar — основной компонент верхней навигации в Vuetify [web:427] -->

    <!-- DRAWER -->
    <v-navigation-drawer
      v-model="drawerModel"
      :permanent="mdAndUp"
      :temporary="!mdAndUp"
      :rail="mdAndUp && rail"
      expand-on-hover
    >
      <v-list nav density="comfortable">
        <v-list-item
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          :prepend-icon="l.icon"
          :title="l.title"
          link
        />
      </v-list>


    </v-navigation-drawer>
    <!-- rail/expand-on-hover — штатные возможности v-navigation-drawer [web:193] -->

    <v-main>
      <v-container class="py-6">
        <router-view />
      </v-container>
    </v-main>
    <!-- app layout собирается из app-bar/drawer/main [web:429] -->
  </v-app>
</template>

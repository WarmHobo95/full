import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import MenuView from '@/views/MenuView.vue'
import LoginView from '@/views/LoginView.vue'
import MyOrdersView from '@/views/MyOrdersView.vue'
import BaristaOrdersView from '@/views/BaristaOrdersView.vue'
import AdminCoffeeView from '@/views/AdminCoffeeView.vue'
import AdminUsersView from '@/views/AdminUsersView.vue'
import ForbiddenView from '@/views/ForbiddenView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import RegisterView from '@/views/RegisterView.vue'


const routes = [
  { path: '/', name: 'menu', component: MenuView },
  { path: '/register', name: 'register', component: RegisterView },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/forbidden', name: 'forbidden', component: ForbiddenView },

  { path: '/my-orders', name: 'myOrders', component: MyOrdersView, meta: { requiresAuth: true, roles: ['user'] } },
  { path: '/barista/orders', name: 'baristaOrders', component: BaristaOrdersView, meta: { requiresAuth: true, roles: ['barista', 'admin'] } },

  { path: '/admin/coffee', name: 'adminCoffee', component: AdminCoffeeView, meta: { requiresAuth: true, roles: ['admin'] } },
  { path: '/admin/users', name: 'adminUsers', component: AdminUsersView, meta: { requiresAuth: true, roles: ['admin'] } },

  { path: '/:pathMatch(.*)*', name: 'notFound', component: NotFoundView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  // На перезагрузке страницы роль может быть устаревшей — подтянем /me
  if (auth.token && !auth.user) {
    try { await auth.refreshMe() } catch { auth.logout() }
  }

  if (to.meta.requiresAuth && !auth.isAuth) {
    return { name: 'login', query: { next: to.fullPath } }
  }

  if (to.meta.roles && !to.meta.roles.includes(auth.role)) {
    return { name: 'forbidden' }
  }
})

export default router

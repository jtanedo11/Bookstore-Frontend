import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import BookDetailsView from '../views/BookDetailsView.vue'
import RegisterView from '../views/RegisterView.vue'
import LoginView from '../views/LoginView.vue'
import CartView from '../views/CartView.vue'
import OrderListView from '../views/OrderListView.vue'
import OrderDetailsView from '../views/OrderDetailsView.vue'
import AdminView from '../views/AdminView.vue'
import AdminBooksView from '../views/AdminBooksView.vue'
import AdminCategoriesView from '../views/AdminCategoriesView.vue'
import AdminUsersView from '../views/AdminUsersView.vue'
import AdminOrdersView from '../views/AdminOrdersView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/books/:id', component: BookDetailsView },
    { path: '/register', component: RegisterView },
    { path: '/login', component: LoginView },
    { path: '/cart', meta: { requiresAuth: true }, component: CartView },
    { path: '/orders', meta: { requiresAuth: true }, component: OrderListView },
    { path: '/orders/:id',meta: { requiresAuth: true }, component: OrderDetailsView },
    { path: '/admin', meta: { requiresAuth: true, requiresAdmin: true }, component: AdminView },
    { path: '/admin/books', meta: { requiresAuth: true, requiresAdmin: true }, component: AdminBooksView },
    { path: '/admin/categories', meta: { requiresAuth: true, requiresAdmin: true }, component: AdminCategoriesView },
    { path: '/admin/users', meta: { requiresAuth: true, requiresAdmin: true }, component: AdminUsersView },
    { path: '/admin/orders', meta: { requiresAuth: true, requiresAdmin: true }, component: AdminOrdersView },
  ],
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  const role  = localStorage.getItem('role')

  if (to.meta.requiresAuth && !token) {
    return '/login'
  }

  if (to.meta.requiresAdmin && role !== 'admin') {
    return '/'
  }

  // Redirect logged-in users away from login/register
  if ((to.path === '/login' || to.path === '/register') && token) {
    return role === 'admin' ? '/admin' : '/'
  }
})

export default router
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import BookDetailsView from '../views/BookDetailsView.vue'
import RegisterView from '../views/RegisterView.vue'
import LoginView from '../views/LoginView.vue'
import CartView from '../views/CartView.vue'
import OrderListView  from '../views/OrderListView.vue'
import OrderDetailsView from '../views/OrderDetailsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/books/:id', component: BookDetailsView },
    { path: '/register', component: RegisterView },
    { path: '/login', component: LoginView},
    { path: '/cart', component: CartView},
    { path: '/orders', component: OrderListView},
    { path: '/orders/:id', component: OrderDetailsView}
  ],
})

export default router

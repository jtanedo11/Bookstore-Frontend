<template>
  <v-app-bar color="primary" elevation="2" height="64">
    <v-container class="d-flex align-center">

      <!-- Logo / Title -->
      <router-link to="/" class="logo-text text-decoration-none">
        BookStore
      </router-link>

      <v-spacer />

      <!-- Desktop Nav (md and above) -->
      <div class="d-none d-md-flex align-center ga-2">
        <template v-if="isLoggedIn">
          <v-btn variant="text" color="white" to="/cart">
            <v-badge :content="cartCount" :model-value="cartCount > 0" color="secondary">
              <v-icon>mdi-cart-outline</v-icon>
            </v-badge>
            <span class="ml-2">Cart</span>
          </v-btn>

          <v-btn variant="text" color="white" to="/orders">
            <v-icon start>mdi-clipboard-list-outline</v-icon>
            Orders
          </v-btn>

          <v-btn variant="text" color="white" @click="handleLogout">
            <v-icon start>mdi-logout</v-icon>
            Logout
          </v-btn>
        </template>

        <template v-else>
          <v-btn variant="outlined" color="white" to="/login">
            <v-icon start>mdi-login</v-icon>
            Login
          </v-btn>
        </template>
      </div>

      <!-- Mobile Hamburger (below md) -->
      <v-app-bar-nav-icon
        color="white"
        class="d-flex d-md-none"
        @click="drawer = !drawer"
      />

    </v-container>
  </v-app-bar>

  <!-- Mobile Drawer -->
  <v-navigation-drawer v-model="drawer" location="right" temporary>
    <v-list nav>

      <template v-if="isLoggedIn">
        <v-list-item to="/cart" prepend-icon="mdi-cart-outline" @click="drawer = false">
          <template #title>
            Cart
            <v-badge
              v-if="cartCount > 0"
              :content="cartCount"
              color="secondary"
              inline
              class="ml-2"
            />
          </template>
        </v-list-item>

        <v-list-item
          to="/orders"
          prepend-icon="mdi-clipboard-list-outline"
          title="Orders"
          @click="drawer = false"
        />

        <v-divider class="my-2" />

        <v-list-item
          prepend-icon="mdi-logout"
          title="Logout"
          @click="handleLogout"
        />
      </template>

      <template v-else>
        <v-list-item
          to="/login"
          prepend-icon="mdi-login"
          title="Login"
          @click="drawer = false"
        />
      </template>

    </v-list>
  </v-navigation-drawer>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
// import { useAuthStore } from '@/stores/auth'
// import { useCartStore } from '@/stores/cart'

const router = useRouter()
const drawer = ref(false)

// ── Uncomment these when your Pinia stores are ready ─────────────────────────
// const authStore = useAuthStore()
// const cartStore = useCartStore()
// const isLoggedIn = computed(() => authStore.isLoggedIn)
// const cartCount  = computed(() => cartStore.totalItems)

// ── Temporary placeholders (replace with store values above) ─────────────────
const isLoggedIn = ref(true)   // toggle to false to preview logged-out state
const cartCount  = ref(2)

function handleLogout() {
  drawer.value = false
  // authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.logo-text {
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: 1.4rem;
  color: white;
  letter-spacing: -0.02em;
}
</style>
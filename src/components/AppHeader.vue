<template>
  <v-app-bar color="primary" elevation="2" height="64">
    <v-container class="d-flex align-center">

      <router-link to="/" class="logo-text text-decoration-none">
        BookStore
      </router-link>

      <v-spacer />

      <!-- Desktop Nav -->
      <div class="d-none d-md-flex align-center ga-2">
        <template v-if="isLoggedIn">

          <!-- Regular user links -->
          <template v-if="!isAdmin">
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
          </template>

          <!-- Admin links -->
          <template v-else>
            <v-btn variant="text" color="white" to="/admin">
              <v-icon start>mdi-view-dashboard-outline</v-icon>
              Dashboard
            </v-btn>
            <v-btn variant="text" color="white" to="/admin/books">
              <v-icon start>mdi-book-multiple</v-icon>
              Books
            </v-btn>
            <v-btn variant="text" color="white" to="/admin/categories">
              <v-icon start>mdi-tag-multiple</v-icon>
              Categories
            </v-btn>
            <v-btn variant="text" color="white" to="/admin/users">
              <v-icon start>mdi-account-group</v-icon>
              Users
            </v-btn>
            <v-btn variant="text" color="white" to="/admin/orders">
              <v-icon start>mdi-clipboard-list-outline</v-icon>
              Orders
            </v-btn>
          </template>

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

      <!-- Mobile Hamburger -->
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

        <!-- Regular user links -->
        <template v-if="!isAdmin">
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
        </template>

        <!-- Admin links -->
        <template v-else>
          <v-list-item
            to="/admin"
            prepend-icon="mdi-view-dashboard-outline"
            title="Dashboard"
            @click="drawer = false"
          />
          <v-list-item
            to="/admin/books"
            prepend-icon="mdi-book-multiple"
            title="Books"
            @click="drawer = false"
          />
          <v-list-item
            to="/admin/categories"
            prepend-icon="mdi-tag-multiple"
            title="Categories"
            @click="drawer = false"
          />
          <v-list-item
            to="/admin/users"
            prepend-icon="mdi-account-group"
            title="Users"
            @click="drawer = false"
          />
          <v-list-item
            to="/admin/orders"
            prepend-icon="mdi-clipboard-list-outline"
            title="Orders"
            @click="drawer = false"
          />
        </template>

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
  import { ref, computed, watch } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores/auth'
  import { useCartStore } from '@/stores/cart'

  const router    = useRouter()
  const drawer    = ref(false)
  const authStore = useAuthStore()
  const cartStore = useCartStore()

  const isLoggedIn = computed(() => authStore.isLoggedIn)
  const isAdmin    = computed(() => authStore.isAdmin)
  const cartCount  = computed(() => cartStore.cartCount)

  watch(isLoggedIn, (loggedIn) => {
    if (loggedIn && !isAdmin.value) cartStore.fetchCart()
    else cartStore.clearCart()
  }, { immediate: true })

  function handleLogout() {
    drawer.value = false
    authStore.logoutUser()
    cartStore.clearCart()
    router.push('/')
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
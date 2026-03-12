<template>
  <v-container class="py-8">

    <div class="mb-8">
      <h1 class="page-title">Admin Dashboard</h1>
    </div>

    <v-row>

      <!-- ─── Recent Orders ────────────────────────────────────────────── -->
      <v-col cols="12" md="6">
        <div class="d-flex align-center justify-space-between mb-3">
          <h2 class="section-title">Recent Orders</h2>
          <v-btn variant="text" color="primary" to="/admin/orders" size="small">
            View All <v-icon end>mdi-arrow-right</v-icon>
          </v-btn>
        </div>

        <div v-if="loadingOrders" class="d-flex justify-center py-6">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <v-card v-else rounded="xl" border>
          <v-list v-if="recentOrders.length" lines="two" class="pa-0">
            <template v-for="(order, index) in recentOrders" :key="order.orderId">
              <v-list-item
                :subtitle="formatDate(order.orderDate)"
                class="py-3"
                @click="openOrderDetail(order.orderId)"
                style="cursor:pointer"
              >
                <template #prepend>
                  <v-avatar color="#fdf0f3" size="40" rounded="lg">
                    <v-icon color="#E94560" size="20">mdi-receipt-text-outline</v-icon>
                  </v-avatar>
                </template>
                <template #title>
                  <span class="list-item-title">Order #{{ order.orderId }}</span>
                </template>
                <template #append>
                  <div class="text-right">
                    <p class="list-item-price mb-0">₱{{ Number(order.totalPrice).toFixed(2) }}</p>
                    <p class="text-caption text-grey mb-0">{{ order.username }}</p>
                  </div>
                </template>
              </v-list-item>
              <v-divider v-if="index < recentOrders.length - 1" />
            </template>
          </v-list>
          <div v-else class="pa-6 text-center text-grey">No orders yet.</div>
        </v-card>
      </v-col>

      <!-- ─── Recent Books ─────────────────────────────────────────────── -->
      <v-col cols="12" md="6">
        <div class="d-flex align-center justify-space-between mb-3">
          <h2 class="section-title">Recently Added Books</h2>
          <v-btn variant="text" color="primary" to="/admin/books" size="small">
            View All <v-icon end>mdi-arrow-right</v-icon>
          </v-btn>
        </div>

        <div v-if="loadingBooks" class="d-flex justify-center py-6">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <v-card v-else rounded="xl" border>
          <v-list v-if="recentBooks.length" lines="two" class="pa-0">
            <template v-for="(book, index) in recentBooks" :key="book.id">
              <v-list-item class="py-3">
                <template #prepend>
                  <v-img
                    :src="book.coverURL || 'https://placehold.co/40x56?text=?'"
                    width="36"
                    height="50"
                    cover
                    rounded="md"
                    style="flex-shrink:0"
                    class="mr-1"
                  />
                </template>
                <template #title>
                  <span class="list-item-title">{{ book.title }}</span>
                </template>
                <template #subtitle>
                  <span>{{ book.author }}</span>
                </template>
                <template #append>
                  <div class="text-right">
                    <p class="list-item-price mb-0">₱{{ Number(book.price).toFixed(2) }}</p>
                    <p class="text-caption text-grey mb-0">{{ book.category?.name ?? '—' }}</p>
                  </div>
                </template>
              </v-list-item>
              <v-divider v-if="index < recentBooks.length - 1" />
            </template>
          </v-list>
          <div v-else class="pa-6 text-center text-grey">No books yet.</div>
        </v-card>
      </v-col>

      <!-- ─── Recent Users ─────────────────────────────────────────────── -->
      <v-col cols="12" md="6">
        <div class="d-flex align-center justify-space-between mb-3 mt-4">
          <h2 class="section-title">Recently Added Users</h2>
          <v-btn variant="text" color="primary" to="/admin/users" size="small">
            View All <v-icon end>mdi-arrow-right</v-icon>
          </v-btn>
        </div>

        <div v-if="loadingUsers" class="d-flex justify-center py-6">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <v-card v-else rounded="xl" border>
          <v-list v-if="recentUsers.length" lines="two" class="pa-0">
            <template v-for="(user, index) in recentUsers" :key="user.id">
              <v-list-item class="py-3">
                <template #prepend>
                  <v-avatar color="primary" size="40" rounded="lg">
                    <span class="text-white text-caption font-weight-bold">
                      {{ user.firstName[0] }}{{ user.lastName[0] }}
                    </span>
                  </v-avatar>
                </template>
                <template #title>
                  <span class="list-item-title">{{ user.firstName }} {{ user.lastName }}</span>
                </template>
                <template #subtitle>
                  <span>@{{ user.username }}</span>
                </template>
                <template #append>
                  <v-chip
                    :color=" 'primary' "
                    size="x-small"
                    variant="tonal"
                    label
                  >
                    {{ formatRole(user.role) }}
                  </v-chip>
                </template>
              </v-list-item>
              <v-divider v-if="index < recentUsers.length - 1" />
            </template>
          </v-list>
          <div v-else class="pa-6 text-center text-grey">No users yet.</div>
        </v-card>
      </v-col>

    </v-row>

    <OrderDetailsDialog v-model="orderDetailsDialog" :order="selectedOrder" />

  </v-container>
</template>

<script setup>
  import { ref, computed, onMounted } from 'vue'
  import { api } from '@/services/api'
  import { useAuthStore } from '@/stores/auth'
  import OrderDetailsDialog from '@/components/OrderDetailsDialog.vue'

  const authStore = useAuthStore()
  const username  = computed(() => authStore.user?.username ?? 'Admin')

  const recentOrders  = ref([])
  const recentBooks   = ref([])
  const recentUsers   = ref([])
  const loadingOrders = ref(false)
  const loadingBooks  = ref(false)
  const loadingUsers  = ref(false)

  const orderDetailsDialog = ref(false)
  const selectedOrder      = ref(null)

  async function fetchRecentOrders() {
    loadingOrders.value = true
    try {
      const data = await api.get('/admin/orders?page=0&size=5', true)
      recentOrders.value = data.content
    } catch (err) {
      console.error('Failed to load recent orders', err)
    } finally {
      loadingOrders.value = false
    }
  }

  async function fetchRecentBooks() {
    loadingBooks.value = true
    try {
      const data = await api.get('/admin/books?page=0&size=5', true)
      recentBooks.value = data.content
    } catch (err) {
      console.error('Failed to load recent books', err)
    } finally {
      loadingBooks.value = false
    }
  }

  async function fetchRecentUsers() {
    loadingUsers.value = true
    try {
      const data = await api.get('/admin/users?page=0&size=5', true)
      recentUsers.value = data.content
    } catch (err) {
      console.error('Failed to load recent users', err)
    } finally {
      loadingUsers.value = false
    }
  }

  function openOrderDetail(orderId) {
    selectedOrder.value      = recentOrders.value.find(o => o.orderId === orderId) ?? null
    orderDetailsDialog.value = true
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-PH', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  function formatRole(role) {
    return role.charAt(0).toUpperCase() + role.slice(1)
  }

  onMounted(() => {
    fetchRecentOrders()
    fetchRecentBooks()
    fetchRecentUsers()
  })
</script>

<style scoped>
  .page-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: clamp(1.6rem, 4vw, 2.2rem);
    letter-spacing: -0.02em;
    color: #1A1A2E;
  }
  .section-title {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 1rem;
    color: #1A1A2E;
  }
  .list-item-title {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 0.9rem;
    color: #1A1A2E;
  }
  .list-item-price {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 0.9rem;
    color: #000000;
  }
</style>
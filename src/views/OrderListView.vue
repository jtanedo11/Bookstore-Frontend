<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="page-title">My Orders</h1>
      <p class="page-subtitle">Your purchase history</p>
    </div>

    <v-row class="mb-6" align="center">
      <v-col cols="12" sm="8" md="9">
        <v-text-field
          v-model="searchDate"
          placeholder="Search by date (e.g. March, 2025)..."
          prepend-inner-icon="mdi-calendar-search-outline"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          bg-color="white"
        />
      </v-col>
      <v-col cols="12" sm="4" md="3">
        <v-select
          v-model="sortOrder"
          :items="sortOptions"
          prepend-inner-icon="mdi-sort-calendar-descending"
          variant="outlined"
          rounded="lg"
          hide-details
          bg-color="white"
        />
      </v-col>
    </v-row>

    <div v-if="loading" class="d-flex justify-center align-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <v-alert
      v-else-if="error"
      type="error"
      variant="tonal"
      rounded="lg"
      class="mb-6"
    >
      {{ error }}
      <template #append>
        <v-btn variant="text" @click="fetchOrders">Retry</v-btn>
      </template>
    </v-alert>

    <template v-else>

      <p class="results-count mb-4">
        Showing {{ filteredOrders.length }} order{{ filteredOrders.length !== 1 ? 's' : '' }}
        <span v-if="searchDate"> for <strong>{{ searchDate }}</strong></span>
      </p>

      <div
        v-if="orders.length === 0"
        class="d-flex flex-column align-center justify-center py-16 text-center"
      >
        <v-icon size="72" color="grey-lighten-1">mdi-package-variant</v-icon>
        <p class="mt-4 text-grey text-h6">No orders yet</p>
        <v-btn color="primary" class="mt-4" to="/">Start Shopping</v-btn>
      </div>

      <div
        v-else-if="filteredOrders.length === 0"
        class="d-flex flex-column align-center justify-center py-16 text-center"
      >
        <v-icon size="64" color="grey-lighten-1">mdi-calendar-remove-outline</v-icon>
        <p class="mt-4 text-grey">No orders found for that date.</p>
        <v-btn variant="text" color="primary" class="mt-2" @click="searchDate = ''">
          Clear filter
        </v-btn>
      </div>

      <div v-else>
        <v-card
          v-for="order in filteredOrders"
          :key="order.orderId"
          class="order-card mb-4"
          rounded="xl"
          border
          @click="router.push(`/orders/${order.orderId}`)"
        >
          <div class="d-flex align-center pa-5 ga-4">

            <!-- Icon -->
            <div class="order-icon-wrap">
              <v-icon color="secondary" size="22">mdi-package-variant-closed</v-icon>
            </div>

            <!-- Meta -->
            <div class="flex-grow-1">
              <div class="d-flex align-center ga-2 mb-1">
                <span class="order-id">Order #{{ order.orderId }}</span>
                <v-chip size="x-small" color="success" variant="tonal" label>Completed</v-chip>
              </div>
              <div class="d-flex align-center ga-4 order-meta">
                <span>
                  <v-icon size="13" class="mr-1">mdi-calendar-outline</v-icon>
                  {{ formatDate(order.orderDate) }}
                </span>
                <span>
                  <v-icon size="13" class="mr-1">mdi-book-multiple-outline</v-icon>
                  {{ totalItems(order) }} {{ totalItems(order) === 1 ? 'item' : 'items' }}
                </span>
              </div>
            </div>

            <!-- Total + Arrow -->
            <div class="d-flex align-center ga-3">
              <span class="order-total">₱{{ Number(order.totalPrice).toFixed(2) }}</span>
              <v-icon color="grey-lighten-1">mdi-chevron-right</v-icon>
            </div>

          </div>
        </v-card>
      </div>
    </template>
  </v-container>
</template>

<script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { getMyOrders } from '@/services/orderService'

  const router     = useRouter()
  const orders     = ref([])
  const loading    = ref(false)
  const error      = ref('')
  const searchDate = ref('')
  const sortOrder  = ref('Newest First')

  const sortOptions = ['Newest First', 'Oldest First']

  const filteredOrders = computed(() => {
    let result = [...orders.value]

    if (searchDate.value) {
      const q = searchDate.value.toLowerCase()
      result = result.filter(order =>
        formatDate(order.orderDate).toLowerCase().includes(q)
      )
    }

    result.sort((a, b) => {
      const dateA = new Date(a.orderDate)
      const dateB = new Date(b.orderDate)
      return sortOrder.value === 'Newest First' ? dateB - dateA : dateA - dateB
    })

    return result
  })

  async function fetchOrders() {
    loading.value = true
    error.value   = ''
    try {
      orders.value = await getMyOrders()
    } catch (err) {
      error.value = 'Failed to load orders. Please try again.'
    } finally {
      loading.value = false
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-PH', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })
  }

  function totalItems(order) {
    return order.items.reduce((sum, i) => sum + i.quantity, 0)
  }

  onMounted(fetchOrders)
</script>

<style scoped>
  .page-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: clamp(1.6rem, 4vw, 2.2rem);
    letter-spacing: -0.02em;
    color: #1A1A2E;
  }
  .page-subtitle {
    color: #888;
    font-size: 1rem;
    margin-top: 4px;
  }
  .results-count {
    font-size: 0.9rem;
    color: #888;
  }

  .order-card {
    border-color: #eee !important;
    cursor: pointer;
    transition: box-shadow 0.2s ease, border-color 0.2s ease;
  }
  .order-card:hover {
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08) !important;
    border-color: #ddd !important;
  }

  .order-icon-wrap {
    width: 44px;
    height: 44px;
    background: #fdf0f3;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .order-id {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 0.95rem;
    color: #1A1A2E;
  }
  .order-meta {
    font-size: 0.8rem;
    color: #999;
  }
  .order-total {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.1rem;
    color: #E94560;
  }
</style>
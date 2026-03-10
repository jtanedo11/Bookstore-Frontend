<template>
  <v-container class="py-8">

    <v-btn
      variant="text"
      color="primary"
      class="mb-6 px-0"
      @click="router.back()"
    >
      <v-icon start>mdi-arrow-left</v-icon>
      Back to Orders
    </v-btn>

    <div v-if="loading" class="d-flex justify-center align-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <v-alert
      v-else-if="error"
      type="error"
      variant="tonal"
      rounded="lg"
    >
      {{ error }}
      <template #append>
        <v-btn variant="text" @click="fetchOrder">Retry</v-btn>
      </template>
    </v-alert>

    <template v-else-if="order">
      <div class="mb-6">
        <div class="d-flex align-center ga-3 mb-1">
          <h1 class="page-title">Order #{{ order.orderId }}</h1>
          <v-chip color="success" variant="tonal" label size="small">Completed</v-chip>
        </div>
        <div class="d-flex align-center ga-4 order-meta">
          <span>
            <v-icon size="14" class="mr-1">mdi-calendar-outline</v-icon>
            {{ formatDate(order.orderDate) }}
          </span>
          <span>
            <v-icon size="14" class="mr-1">mdi-book-multiple-outline</v-icon>
            {{ totalItems }} {{ totalItems === 1 ? 'item' : 'items' }}
          </span>
        </div>
      </div>

      <v-row>

        <v-col cols="12" md="8">
          <h2 class="section-label mb-4">Items Ordered</h2>

          <v-card
            v-for="item in order.items"
            :key="item.bookId"
            class="item-card mb-4"
            rounded="xl"
            border
          >
            <div class="d-flex align-center pa-4 ga-4">

              <v-img
                :src="`https://covers.openlibrary.org/b/isbn/${item.bookIsbn}-M.jpg`"
                :alt="item.title"
                width="60"
                height="88"
                rounded="lg"
                cover
                class="flex-shrink-0"
              >
                <template #error>
                  <div class="cover-fallback d-flex align-center justify-center h-100">
                    <v-icon color="grey-lighten-1">mdi-book-open-variant</v-icon>
                  </div>
                </template>
              </v-img>

              <div class="flex-grow-1">
                <p class="item-title mb-1">{{ item.title }}</p>
                <p class="item-unit-price">₱{{ Number(item.price).toFixed(2) }} each</p>
              </div>

              <div class="text-right">
                <p class="item-subtotal">₱{{ (item.price * item.quantity).toFixed(2) }}</p>
                <p class="item-qty">Qty: {{ item.quantity }}</p>
              </div>

            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="4">
          <v-card rounded="xl" border class="pa-6">
            <h2 class="summary-title mb-6">Order Summary</h2>

            <div
              v-for="item in order.items"
              :key="item.bookId"
              class="d-flex justify-space-between mb-2"
            >
              <span class="text-body-2 text-grey">{{ item.title }} x{{ item.quantity }}</span>
              <span class="text-body-2">₱{{ (item.price * item.quantity).toFixed(2) }}</span>
            </div>

            <v-divider class="my-4" />

            <!-- Total -->
            <div class="d-flex justify-space-between align-center">
              <span class="font-weight-bold">Total</span>
              <span class="total-price">₱{{ Number(order.totalPrice).toFixed(2) }}</span>
            </div>
          </v-card>
        </v-col>

      </v-row>
    </template>
  </v-container>
</template>

<script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import { getMyOrders } from '@/services/orderService'

  const router  = useRouter()
  const route   = useRoute()
  const order   = ref(null)
  const loading = ref(false)
  const error   = ref('')

  const totalItems = computed(() =>
    order.value?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0
  )

  async function fetchOrder() {
    loading.value = true
    error.value   = ''
    try {
      // Fetch all orders and find the matching one by id
      const orders = await getMyOrders()
      order.value  = orders.find(o => o.orderId === Number(route.params.id)) ?? null
      if (!order.value) error.value = 'Order not found.'
    } catch (err) {
      error.value = 'Failed to load order. Please try again.'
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

  onMounted(fetchOrder)
</script>

<style scoped>
  .page-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: clamp(1.4rem, 4vw, 2rem);
    letter-spacing: -0.02em;
    color: #1A1A2E;
  }
  .order-meta {
    font-size: 0.85rem;
    color: #999;
  }

  .section-label {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #aaa;
  }

  .item-card {
    border-color: #eee !important;
    transition: box-shadow 0.2s ease;
  }
  .item-card:hover {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.07) !important;
  }

  .cover-fallback {
    background: #f5f5f5;
    width: 60px;
    height: 88px;
    border-radius: 8px;
  }

  .item-title {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 0.95rem;
    color: #1A1A2E;
    margin: 0;
  }
  .item-unit-price {
    font-size: 0.8rem;
    color: #aaa;
    margin: 0;
  }
  .item-subtotal {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 1rem;
    color: #1A1A2E;
    margin: 0;
  }
  .item-qty {
    font-size: 0.8rem;
    color: #999;
    margin: 0;
  }

  .summary-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.3rem;
    color: #1A1A2E;
  }
  .total-price {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.4rem;
    color: #E94560;
  }
</style>
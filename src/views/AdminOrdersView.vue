<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="page-title">Orders</h1>
    </div>

    <v-row class="mb-4" align="center">
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="orderSearch"
          placeholder="Search by username..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          density="compact"
          @update:model-value="onOrderSearchChange"
        />
      </v-col>
      <v-col cols="12" sm="6" class="d-flex align-center justify-end">
        <v-select
          v-model="pageSize"
          :items="pageSizeOptions"
          prefix="Per page:"
          variant="outlined"
          rounded="lg"
          hide-details
          density="compact"
          style="max-width: 200px"
          :menu-props="{ location: 'bottom' }"
          @update:model-value="onPageSizeChange"
        />
      </v-col>
    </v-row>

    <p class="results-count mb-3">
      {{ orderTotalElements }} order{{ orderTotalElements !== 1 ? 's' : '' }} found
    </p>

    <div v-if="loadingOrders" class="d-flex justify-center py-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <div v-else>
      <div v-if="orders.length === 0" class="text-center text-grey py-6">
        No orders found.
      </div>

      <v-row v-else>
        <v-col
          v-for="order in orders"
          :key="order.orderId"
          cols="12"
          sm="6"
          md="4"
        >
          <OrderCard :order="order" @click="openOrderDetail" />
        </v-col>
      </v-row>

      <div v-if="orderTotalPages > 1" class="d-flex justify-center mt-4">
        <v-pagination
          v-model="orderPage"
          :length="orderTotalPages"
          :total-visible="5"
          color="primary"
          rounded="lg"
          @update:model-value="fetchOrders"
        />
      </div>
    </div>

    <OrderDetailsDialog
      v-model="orderDetailsDialog"
      :order="selectedOrder"
    />

  </v-container>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import { api } from '@/services/api'
  import OrderCard from '@/components/OrderCard.vue'
  import OrderDetailsDialog from '@/components/OrderDetailsDialog.vue'

  const pageSize        = ref(5)
  const pageSizeOptions = [5, 10, 25, 50]

  const orders             = ref([])
  const loadingOrders      = ref(false)
  const orderSearch        = ref('')
  const orderPage          = ref(1)
  const orderTotalPages    = ref(1)
  const orderTotalElements = ref(0)
  let   orderSearchTimeout = null

  const orderDetailsDialog = ref(false)
  const selectedOrder      = ref(null)

  async function fetchOrders() {
    loadingOrders.value = true
    try {
      const params = new URLSearchParams({ page: orderPage.value - 1, size: pageSize.value })
      if (orderSearch.value?.trim()) params.append('search', orderSearch.value.trim())
      const data = await api.get(`/admin/orders?${params}`, true)
      orders.value             = data.content
      orderTotalPages.value    = data.totalPages
      orderTotalElements.value = data.totalElements
    } finally {
      loadingOrders.value = false
    }
  }

  function onOrderSearchChange(val) {
    orderSearch.value = val ?? ''
    clearTimeout(orderSearchTimeout)
    orderSearchTimeout = setTimeout(() => { orderPage.value = 1; fetchOrders() }, 400)
  }

  function onPageSizeChange() {
    orderPage.value = 1
    fetchOrders()
  }

  function openOrderDetail(orderId) {
    selectedOrder.value      = orders.value.find(o => o.orderId === orderId) ?? null
    orderDetailsDialog.value = true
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
  .results-count { font-size: 0.9rem; color: #888; }
</style>
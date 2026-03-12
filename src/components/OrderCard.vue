<template>
  <v-card
    class="order-card h-100"
    rounded="xl"
    border
    hover
    @click="$emit('click', order.orderId)"
  >
    <!-- Header -->
    <div class="pa-4 d-flex align-center justify-space-between">
      <div class="d-flex align-center ga-3">
        <div class="order-icon-wrap">
          <v-icon color="secondary" size="18">mdi-package-variant-closed</v-icon>
        </div>
        <div>
          <p class="order-id mb-0">Order #{{ order.orderId }}</p>
          <p class="order-date mb-0">{{ formatDate(order.orderDate) }}</p>
        </div>
      </div>
      <v-chip size="x-small" color="success" variant="tonal" label>Completed</v-chip>
    </div>

    <v-divider />

    <!-- User + item count -->
    <div class="pa-4 d-flex align-center justify-space-between">
      <span class="order-meta">
        <v-icon size="13" class="mr-1">mdi-account-outline</v-icon>
        {{ order.username }}
      </span>
      <span class="order-meta">
        <v-icon size="13" class="mr-1">mdi-book-multiple-outline</v-icon>
        {{ totalItems }} {{ totalItems === 1 ? 'item' : 'items' }}
      </span>
    </div>

    <v-divider />

    <!-- Total -->
    <div class="pa-4 d-flex align-center justify-space-between">
      <span class="order-meta">Order Total</span>
      <span class="order-total">₱{{ Number(order.totalPrice).toFixed(2) }}</span>
    </div>
  </v-card>
</template>

<script setup>
  import { computed } from 'vue'

  const props = defineProps({
    order: { type: Object, required: true },
  })

  defineEmits(['click'])

  const totalItems = computed(() =>
    props.order.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0
  )

  function formatDate(dateStr) {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-PH', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }
</script>

<style scoped>
  .order-card {
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    border-color: #eee !important;
  }
  .order-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08) !important;
  }
  .order-icon-wrap {
    width: 36px; height: 36px;
    background: #fdf0f3;
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .order-id {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 0.9rem;
    color: #1A1A2E;
    line-height: 1.2;
  }
  .order-date {
    font-size: 0.75rem;
    color: #aaa;
    line-height: 1.2;
  }
  .order-meta {
    font-size: 0.8rem;
    color: #aaa;
    display: flex;
    align-items: center;
  }
  .order-total {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.05rem;
    color: #E94560;
  }
</style>
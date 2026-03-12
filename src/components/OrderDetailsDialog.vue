<template>
  <v-dialog
    :model-value="modelValue"
    max-width="780"
    rounded="xl"
    scrollable
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="xl">
      <template v-if="order">

        <!-- Header -->
        <div class="pa-6 pb-4 d-flex align-center justify-space-between">
          <div>
            <div class="d-flex align-center ga-3 mb-1">
              <h2 class="dialog-title">Order #{{ order.orderId }}</h2>
              <v-chip color="success" variant="tonal" label size="small">Completed</v-chip>
            </div>
            <div class="d-flex align-center ga-4 order-meta">
              <span>
                <v-icon size="14" class="mr-1">mdi-account-outline</v-icon>
                {{ order.username }}
              </span>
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
          <v-btn icon variant="text" @click="$emit('update:modelValue', false)">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>

        <v-divider />

        <v-card-text class="pa-6">
          <v-row>

            <!-- Items -->
            <v-col cols="12" md="7">
              <p class="section-label mb-4">Items Ordered</p>
              <v-card rounded="xl" border>
                <div class="pa-5">
                  <div v-for="(item, index) in order.items" :key="item.bookId">
                    <div class="d-flex align-center ga-4 py-3">
                      <div class="flex-grow-1">
                        <p class="item-title mb-1">{{ item.title }}</p>
                        <p class="item-unit-price">₱{{ Number(item.price).toFixed(2) }} each</p>
                      </div>
                      <div class="text-right">
                        <p class="item-subtotal">₱{{ (item.price * item.quantity).toFixed(2) }}</p>
                        <p class="item-qty">Qty: {{ item.quantity }}</p>
                      </div>
                    </div>
                    <v-divider v-if="index < order.items.length - 1" />
                  </div>
                </div>
              </v-card>
            </v-col>

            <!-- Summary -->
            <v-col cols="12" md="5">
              <p class="section-label mb-4">Order Summary</p>
              <v-card rounded="xl" border class="pa-5">
                <div
                  v-for="item in order.items"
                  :key="item.bookId"
                  class="d-flex justify-space-between mb-2"
                >
                  <span class="text-body-2 text-grey">{{ item.title }} x{{ item.quantity }}</span>
                  <span class="text-body-2">₱{{ (item.price * item.quantity).toFixed(2) }}</span>
                </div>
                <v-divider class="my-4" />
                <div class="d-flex justify-space-between align-center">
                  <span class="font-weight-bold">Total</span>
                  <span class="total-price">₱{{ Number(order.totalPrice).toFixed(2) }}</span>
                </div>
              </v-card>
            </v-col>

          </v-row>
        </v-card-text>

      </template>
    </v-card>
  </v-dialog>
</template>

<script setup>
  import { computed } from 'vue'

  const props = defineProps({
    modelValue: { type: Boolean, default: false },
    order:      { type: Object, default: null },
  })

  defineEmits(['update:modelValue'])

  const totalItems = computed(() =>
    props.order?.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0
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
  .dialog-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.4rem;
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
  .total-price {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.4rem;
    color: #000000;
  }
</style>
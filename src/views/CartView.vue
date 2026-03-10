<template>
  <v-container class="py-8">

    <!-- Page Title -->
    <div class="mb-6">
      <h1 class="page-title">My Cart</h1>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="d-flex justify-center align-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <!-- Error State -->
    <v-alert
      v-else-if="error"
      type="error"
      variant="tonal"
      rounded="lg"
      class="mb-6"
    >
      {{ error }}
      <template #append>
        <v-btn variant="text" @click="fetchCart">Retry</v-btn>
      </template>
    </v-alert>

    <!-- Empty Cart -->
    <div
      v-else-if="!cart || cart.items.length === 0"
      class="d-flex flex-column align-center justify-center py-16 text-center"
    >
      <v-icon size="72" color="grey-lighten-1">mdi-cart-off</v-icon>
      <p class="mt-4 text-grey text-h6">Your cart is empty</p>
      <v-btn color="primary" class="mt-4" to="/">Browse Books</v-btn>
    </div>

    <!-- Cart Items -->
    <template v-else>
      <v-row>

        <!-- Items List -->
        <v-col cols="12" md="8">
          <v-card
            v-for="item in cart.items"
            :key="item.bookId"
            class="cart-item-card mb-4"
            rounded="xl"
            border
          >
            <div class="d-flex align-center pa-4 ga-4">

              <!-- Book Cover -->
              <v-img
                :src="`https://covers.openlibrary.org/b/isbn/${item.bookIsbn}-M.jpg`"
                :alt="item.bookTitle"
                width="70"
                height="100"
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

              <!-- Book Info -->
              <div class="flex-grow-1">
                <p class="item-title mb-1">{{ item.bookTitle }}</p>
                <p class="item-price">₱{{ Number(item.bookPrice).toFixed(2) }}</p>
              </div>

              <!-- Quantity Selector -->
              <div class="qty-control d-flex align-center">
                <v-btn
                  icon
                  size="x-small"
                  variant="tonal"
                  @click="updateQuantity(item, item.quantity - 1)"
                  :disabled="item.quantity <= 1"
                >
                  <v-icon>mdi-minus</v-icon>
                </v-btn>
                <span class="qty-value mx-3">{{ item.quantity }}</span>
                <v-btn
                  icon
                  size="x-small"
                  variant="tonal"
                  @click="updateQuantity(item, item.quantity + 1)"
                >
                  <v-icon>mdi-plus</v-icon>
                </v-btn>
              </div>

              <!-- Item Total -->
              <div class="text-right" style="min-width: 90px;">
                <p class="item-total">₱{{ (item.bookPrice * item.quantity).toFixed(2) }}</p>
              </div>

              <!-- Remove Button -->
              <v-btn
                icon
                size="small"
                variant="text"
                color="error"
                @click="removeItem(item.bookId)"
              >
                <v-icon>mdi-trash-can-outline</v-icon>
                <v-tooltip activator="parent" location="top">Remove</v-tooltip>
              </v-btn>

            </div>
          </v-card>
        </v-col>

        <!-- Order Summary -->
        <v-col cols="12" md="4">
          <v-card rounded="xl" border class="pa-6">
            <h2 class="summary-title mb-6">Order Summary</h2>

            <!-- Items breakdown -->
            <div
              v-for="item in cart.items"
              :key="item.bookId"
              class="d-flex justify-space-between mb-2"
            >
              <span class="text-body-2 text-grey">{{ item.bookTitle }} x{{ item.quantity }}</span>
              <span class="text-body-2">₱{{ (item.bookPrice * item.quantity).toFixed(2) }}</span>
            </div>

            <v-divider class="my-4" />

            <!-- Total -->
            <div class="d-flex justify-space-between align-center mb-6">
              <span class="font-weight-bold">Total</span>
              <span class="total-price">₱{{ Number(cart.totalPrice).toFixed(2) }}</span>
            </div>

            <!-- Checkout Button -->
            <v-btn
              color="secondary"
              size="large"
              block
              :loading="checkingOut"
              @click="handleCheckout"
            >
              <v-icon start>mdi-check-circle</v-icon>
              Place Order
            </v-btn>

            <!-- Continue Shopping -->
            <v-btn
              variant="text"
              color="primary"
              block
              class="mt-3"
              to="/"
            >
              Continue Shopping
            </v-btn>

          </v-card>
        </v-col>

      </v-row>
    </template>

    <!-- Checkout Success Snackbar -->
    <v-snackbar
      v-model="successSnackbar"
      color="success"
      location="bottom right"
      :timeout="3000"
      rounded="lg"
    >
      <v-icon start>mdi-check-circle</v-icon>
      Order placed successfully!
      <template #actions>
        <v-btn variant="text" color="white" to="/orders">View Orders</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { getCart, updateCartItem, removeFromCart } from '@/services/cartService'
  import { checkout } from '@/services/orderService'
  import { useCartStore } from '@/stores/cart'

  const router          = useRouter()
  const cart            = ref(null)
  const loading         = ref(false)
  const error           = ref('')
  const checkingOut     = ref(false)
  const successSnackbar = ref(false)
  const cartStore       = useCartStore()

  async function fetchCart() {
    loading.value = true
    error.value   = ''
    try {
      cart.value = await getCart()
    } catch (err) {
      error.value = 'Failed to load cart. Please try again.'
    } finally {
      loading.value = false
    }
  }

  async function updateQuantity(item, newQty) {
    if (newQty < 1) return
    try {
      cart.value = await updateCartItem(item.bookId, newQty)
      await cartStore.fetchCart()
    } catch (err) {
      console.error('Failed to update quantity', err)
    }
  }

  async function removeItem(bookId) {
    try {
      await removeFromCart(bookId)
      await fetchCart()
      await cartStore.fetchCart()
    } catch (err) {
      console.error('Failed to remove item', err)
    }
  }

  async function handleCheckout() {
    checkingOut.value = true
    try {
      await checkout()
      await cartStore.fetchCart()
      successSnackbar.value = true
      await fetchCart()
    } catch (err) {
      console.error('Checkout failed', err)
      error.value = 'Checkout failed. Please try again.'
    } finally {
      checkingOut.value = false
    }
  }

  onMounted(fetchCart)
</script>

<style scoped>
  .page-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: clamp(1.6rem, 4vw, 2.2rem);
    letter-spacing: -0.02em;
    color: #1A1A2E;
  }

  .cart-item-card {
    border-color: #eee !important;
    transition: box-shadow 0.2s ease;
  }
  .cart-item-card:hover {
    box-shadow: 0 4px 20px rgba(0,0,0,0.08) !important;
  }

  .cover-fallback {
    background: #f5f5f5;
    border-radius: 8px;
  }

  .item-title {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 0.95rem;
    color: #1A1A2E;
  }
  .item-price {
    font-size: 0.85rem;
    color: #888;
  }
  .item-total {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    color: #1A1A2E;
  }

  .qty-control {
    background: #f5f5f5;
    border-radius: 10px;
    padding: 4px;
  }
  .qty-value {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 0.95rem;
    min-width: 20px;
    text-align: center;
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
<template>
  <v-container class="py-8">
    <v-btn
      variant="text"
      color="primary"
      class="mb-6 px-0"
      @click="router.back()"
    >
      <v-icon start>mdi-arrow-left</v-icon>
      Back to Catalog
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
        <v-btn variant="text" @click="fetchBook">Retry</v-btn>
      </template>
    </v-alert>

    <v-row v-else-if="book" align="start">
      <v-col cols="12" md="4" class="d-flex justify-center justify-md-start align-self-start">
        <v-img
          :src="`https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`"
          :alt="book.title"
          width="100%"
          max-width="280"
          :aspect-ratio="2/3"
          rounded="xl"
          class="book-cover"
        >
          <template #error>
            <div class="cover-fallback d-flex flex-column align-center justify-center">
              <v-icon size="64" color="grey-lighten-1">mdi-book-open-variant</v-icon>
              <p class="text-grey mt-2 text-caption">No cover available</p>
            </div>
          </template>
        </v-img>
      </v-col>

      <v-col cols="12" md="8">
        <v-chip
          color="secondary"
          label
          size="small"
          class="mb-4 font-weight-bold"
        >
          {{ book.category?.name }}
        </v-chip>

        <h1 class="book-title mb-2">{{ book.title }}</h1>

        <p class="book-author mb-6">
          <v-icon size="18" class="mr-1" color="grey">mdi-account-edit</v-icon>
          by <strong>{{ book.author }}</strong>
        </p>

        <v-divider class="mb-6" />

        <div class="mb-6">
          <p class="section-label mb-2">About this book</p>
          <p class="book-description">{{ book.description }}</p>
        </div>

        <v-divider class="mb-6" />

        <div class="d-flex flex-wrap align-center ga-4">
          <div>
            <p class="section-label mb-1">Price</p>
            <span class="book-price">₱{{ Number(book.price).toFixed(2) }}</span>
          </div>

          <div class="d-flex align-center ga-3 ml-auto">
            <div class="qty-control d-flex align-center">
              <v-btn
                icon
                size="small"
                variant="tonal"
                @click="qty > 1 ? qty-- : null"
              >
                <v-icon>mdi-minus</v-icon>
              </v-btn>
              <span class="qty-value mx-4">{{ qty }}</span>
              <v-btn icon size="small" variant="tonal" @click="qty++">
                <v-icon>mdi-plus</v-icon>
              </v-btn>
            </div>

            <v-btn
              color="secondary"
              size="large"
              :loading="adding"
              @click="handleAddToCart"
            >
              <v-icon start>mdi-cart-plus</v-icon>
              Add to Cart
            </v-btn>

          </div>
        </div>

        <v-snackbar
          v-model="snackbar"
          color="success"
          location="bottom right"
          :timeout="2500"
          rounded="lg"
        >
          <v-icon start>mdi-check-circle</v-icon>
          "{{ book.title }}" added to cart!
        </v-snackbar>

      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import { getBookById } from '@/services/bookService'
  import { useAuthStore } from '@/stores/auth'
  import { addToCart } from '@/services/cartService'
  import { useCartStore } from '@/stores/cart'

  const router  = useRouter()
  const route   = useRoute()
  const book    = ref(null)
  const loading = ref(false)
  const error   = ref('')
  const qty     = ref(1)
  const adding  = ref(false)
  const snackbar = ref(false)
  const authStore  = useAuthStore()
  const isLoggedIn = computed(() => authStore.isLoggedIn)
  const cartStore = useCartStore()
  const vRouter = useRouter()

  async function fetchBook() {
    loading.value = true
    error.value   = ''
    try {
      book.value = await getBookById(route.params.id)
    } catch (err) {
      error.value = 'Failed to load book details. Please try again.'
    } finally {
      loading.value = false
    }
  }

  async function handleAddToCart() {
    adding.value = true
    try {
      await addToCart(book.value.id, qty.value)
      await cartStore.fetchCart() // ← add this
      snackbar.value = true
    } catch (err) {
      console.error('Failed to add to cart', err)
    } finally {
      adding.value = false
    }
  }

  onMounted(fetchBook)
</script>

<style scoped>
  .book-cover {
    box-shadow: 0 16px 48px rgba(0,0,0,0.15);
  }

  .cover-fallback {
    width: 100%;
    max-width: 280px;
    aspect-ratio: 2/3;
    background: #f5f5f5;
    border-radius: 16px;
  }

  .book-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: clamp(1.6rem, 4vw, 2.5rem);
    letter-spacing: -0.02em;
    color: #1A1A2E;
    line-height: 1.15;
  }

  .book-author {
    font-size: 1rem;
    color: #666;
  }

  .section-label {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #aaa;
  }

  .book-description {
    font-size: 1rem;
    color: #444;
    line-height: 1.8;
  }

  .book-price {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 2rem;
    color: #E94560;
  }

  .qty-control {
    background: #f5f5f5;
    border-radius: 12px;
    padding: 4px;
  }

  .qty-value {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 1.1rem;
    min-width: 24px;
    text-align: center;
  }
</style>
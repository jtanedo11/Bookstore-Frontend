<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="page-title">Book Catalog</h1>
    </div>

    <!-- Search + Filter -->
    <v-row class="mb-6" align="center">
      <v-col cols="12" sm="6" md="7">
        <v-text-field
          v-model="search"
          placeholder="Search by title or author..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          bg-color="white"
          @click:clear="clearSearch"
        />
      </v-col>
      <v-col cols="12" sm="4" md="3">
        <v-select
          v-model="selectedCategory"
          :items="categories"
          item-title="name"
          item-value="id"
          placeholder="All Categories"
          prepend-inner-icon="mdi-filter-outline"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          bg-color="white"
          @click:clear="clearCategory"
        />
      </v-col>
      <v-col cols="12" sm="2" md="2">
        <v-select
          v-model="pageSize"
          :items="pageSizeOptions"
          prefix="Per page:"
          variant="outlined"
          rounded="lg"
          hide-details
          bg-color="white"
          :menu-props="{ location: 'bottom' }"
        />
      </v-col>
    </v-row>

    <!-- Loading -->
    <div v-if="loading" class="d-flex justify-center align-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" />
    </div>

    <!-- Error -->
    <v-alert
      v-else-if="error"
      type="error"
      variant="tonal"
      rounded="lg"
      class="mb-6"
    >
      {{ error }}
      <template #append>
        <v-btn variant="text" @click="fetchBooks">Retry</v-btn>
      </template>
    </v-alert>

    <template v-else>
      <!-- Results count -->
      <p class="results-count mb-4">
        Showing {{ books.length }} of {{ totalElements }} book{{ totalElements !== 1 ? 's' : '' }}
        <span v-if="search"> for <strong>{{ search }}</strong></span>
        <span v-else-if="selectedCategory"> in <strong>{{ selectedCategoryName }}</strong></span>
      </p>

      <!-- Empty state -->
      <div
        v-if="books.length === 0"
        class="d-flex flex-column align-center justify-center py-16 text-center"
      >
        <v-icon size="64" color="grey-lighten-1">mdi-book-off-outline</v-icon>
        <p class="mt-4 text-grey">No books found. Try a different search or category.</p>
        <v-btn variant="text" color="primary" class="mt-2" @click="clearFilters">
          Clear filters
        </v-btn>
      </div>

      <!-- Book Grid -->
      <v-row v-else>
        <v-col
          v-for="book in books"
          :key="book.id"
          cols="6"
          sm="4"
          md="3"
        >
          <BookCard :book="book" />
        </v-col>
      </v-row>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="d-flex justify-center mt-8">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="5"
          color="primary"
          rounded="lg"
        />
      </div>
    </template>
  </v-container>
</template>

<script setup>
  import { ref, computed, onMounted, watch } from 'vue'
  import BookCard from '@/components/BookCard.vue'
  import { getBooks, searchBooks, filterByCategory } from '@/services/bookService'
  import { api } from '@/services/api'

  // State
  const books            = ref([])
  const loading          = ref(false)
  const searchLoading    = ref(false)
  const error            = ref('')
  const search           = ref('')
  const selectedCategory = ref(null)
  const categories       = ref([])
  const currentPage      = ref(1) 
  const totalPages       = ref(1)
  const totalElements    = ref(0)
  const pageSize        = ref(12)
  const pageSizeOptions = [8, 12, 24, 48]

  // Selected category name for display
  const selectedCategoryName = computed(() => {
    const cat = categories.value.find(c => c.id === selectedCategory.value)
    return cat?.name ?? ''
  })

  // Fetch categories for dropdown
  async function fetchCategories() {
    try {
      const data = await api.get('/admin/categories?page=0&size=1000')
      categories.value = data.content
    } catch {
      // non-critical, fail silently
    }
  }

  // Main fetch
  async function fetchBooks() {
  if (books.value.length === 0) {
    loading.value = true
  } else {
    searchLoading.value = true
  }
  error.value = ''
  try {
    const page = currentPage.value - 1

    const params = new URLSearchParams({ page: currentPage.value - 1, size: pageSize.value })
    if (search.value.trim())     params.append('q', search.value.trim())
    if (selectedCategory.value)  params.append('categoryId', selectedCategory.value)

    const data = await api.get(`/books?${params}`)
    books.value         = data.content
    totalElements.value = data.totalElements
    totalPages.value    = data.totalPages

  } catch (err) {
    error.value = 'Failed to load books. Please try again.'
  } finally {
    loading.value       = false
    searchLoading.value = false
  }
}

  watch(pageSize, () => {
    currentPage.value = 1
    fetchBooks()
  })

  // When page changes, fetch
  watch(currentPage, fetchBooks)

  // When search or category changes, reset to page 1 and fetch
  watch(search, () => {
    currentPage.value = 1
    fetchBooks()
  })

  watch(selectedCategory, () => {
    currentPage.value = 1
    fetchBooks()
  })

  function clearSearch() {
    search.value = ''
    currentPage.value = 1
    fetchBooks()
  }

  function clearCategory() {
    selectedCategory.value = null
    currentPage.value = 1
    fetchBooks()
  }

  function clearFilters() {
    search.value           = ''
    selectedCategory.value = null
    currentPage.value      = 1
    fetchBooks()
  }

  onMounted(() => {
    fetchCategories()
    fetchBooks()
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
  .results-count {
    font-size: 0.9rem;
    color: #888;
  }
</style>
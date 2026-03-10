<template>
  <v-container class="py-8">

    <!-- Page Title -->
    <div class="mb-6">
      <h1 class="page-title">Book Catalog</h1>
      <p class="page-subtitle">Browse our collection of books</p>
    </div>

    <!-- Search and Filter Bar -->
    <v-row class="mb-6" align="center">
      <v-col cols="12" sm="8" md="9">
        <v-text-field
          v-model="search"
          placeholder="Search by title or author..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          bg-color="white"
        />
      </v-col>
      <v-col cols="12" sm="4" md="3">
        <v-select
          v-model="selectedCategory"
          :items="categories"
          placeholder="All Categories"
          prepend-inner-icon="mdi-filter-outline"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          bg-color="white"
        />
      </v-col>
    </v-row>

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
        <v-btn variant="text" @click="fetchBooks">Retry</v-btn>
      </template>
    </v-alert>

    <template v-else>
      <!-- Results count -->
      <p class="results-count mb-4">
        Showing {{ filteredBooks.length }} book{{ filteredBooks.length !== 1 ? 's' : '' }}
        <span v-if="search || selectedCategory"> for
          <strong>{{ search || selectedCategory }}</strong>
        </span>
      </p>

      <!-- Empty State -->
      <div
        v-if="filteredBooks.length === 0"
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
          v-for="book in filteredBooks"
          :key="book.id"
          cols="6"
          sm="4"
          md="3"
        >
          <BookCard :book="book" />
        </v-col>
      </v-row>
    </template>

  </v-container>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import BookCard from '@/components/BookCard.vue'
import { getBooks } from '@/services/bookService'

// State
const books            = ref([])
const loading          = ref(false)
const error            = ref('')
const search           = ref('')
const selectedCategory = ref(null)

// Categories
const categories = computed(() => {
  const cats = books.value.map((b) => b.category?.name).filter(Boolean)
  return [...new Set(cats)].sort()
})

watch(selectedCategory, (val) => {
  console.log('Selected category:', val)
})

// Filtered Books 
const filteredBooks = computed(() => {
  return books.value.filter((book) => {
    const matchesSearch =
      !search.value ||
      book.title.toLowerCase().includes(search.value.toLowerCase()) ||
      book.author.toLowerCase().includes(search.value.toLowerCase())

    const matchesCategory =
      !selectedCategory.value || book.category?.name === selectedCategory.value

    return matchesSearch && matchesCategory
  })
})

// Fetch Books
async function fetchBooks() {
  loading.value = true
  error.value   = ''
  try {
    books.value = await getBooks()  // 👈 real API call
  } catch (err) {
    error.value = 'Failed to load books. Please try again.'
  } finally {
    loading.value = false
  }
}

function clearFilters() {
  search.value           = ''
  selectedCategory.value = null
}

onMounted(fetchBooks)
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
</style>
<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="page-title">Books</h1>
    </div>

    <v-row class="mb-4" align="center">
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="bookSearch"
          placeholder="Search by title or author..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          density="compact"
          @update:model-value="onBookSearchChange"
        />
      </v-col>
      <v-col cols="12" sm="3">
        <v-select
          v-model="bookCategoryFilter"
          :items="allCategories"
          item-title="name"
          item-value="id"
          placeholder="All Categories"
          prepend-inner-icon="mdi-filter-outline"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          density="compact"
          @update:model-value="onBookFilterChange"
        />
      </v-col>
      <v-col cols="12" sm="3" class="d-flex align-center justify-end ga-2">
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
        <v-btn color="secondary" @click="openAddBook">
          <v-icon start>mdi-plus</v-icon>
          Add Book
        </v-btn>
      </v-col>
    </v-row>

    <p class="results-count mb-3">
      {{ bookTotalElements }} book{{ bookTotalElements !== 1 ? 's' : '' }} found
    </p>

    <div v-if="loadingBooks" class="d-flex justify-center py-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-card v-else rounded="xl" border>
      <v-table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Category</th>
            <th>Price</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="books.length === 0">
            <td colspan="5" class="text-center text-grey py-6">No books found.</td>
          </tr>
          <tr v-for="book in books" :key="book.id">
            <td class="book-title-cell">{{ book.title }}</td>
            <td>{{ book.author }}</td>
            <td>{{ book.category?.name ?? '—' }}</td>
            <td>₱{{ Number(book.price).toFixed(2) }}</td>
            <td class="text-center">
              <v-btn icon size="small" variant="text" color="primary" @click="openEditBook(book)">
                <v-icon>mdi-pencil-outline</v-icon>
                <v-tooltip activator="parent">Edit</v-tooltip>
              </v-btn>
              <v-btn icon size="small" variant="text" color="error" @click="confirmDeleteBook(book)">
                <v-icon>mdi-trash-can-outline</v-icon>
                <v-tooltip activator="parent">Delete</v-tooltip>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <div v-if="bookTotalPages > 1" class="d-flex justify-center mt-4">
      <v-pagination
        v-model="bookPage"
        :length="bookTotalPages"
        :total-visible="5"
        color="primary"
        rounded="lg"
        @update:model-value="fetchBooks"
      />
    </div>

    <!-- ADD / EDIT BOOK DIALOG -->
    <v-dialog v-model="bookDialog" max-width="560" rounded="xl">
      <v-card rounded="xl" class="pa-6">
        <h2 class="dialog-title mb-6">{{ editingBook ? 'Edit Book' : 'Add New Book' }}</h2>
        <v-text-field v-model="bookForm.title" label="Title" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field v-model="bookForm.author" label="Author" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field v-model.number="bookForm.price" label="Price (₱)" type="number" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field v-model="bookForm.coverUrl" label="Cover Image URL (optional)" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-select
          v-model="bookForm.categoryId"
          :items="allCategories"
          item-title="name"
          item-value="id"
          label="Category"
          variant="outlined"
          rounded="lg"
          hide-details="auto"
          class="mb-4"
        />
        <v-textarea v-model="bookForm.description" label="Description" variant="outlined" rounded="lg" hide-details="auto" rows="3" class="mb-6" />
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="bookDialog = false">Cancel</v-btn>
          <v-btn color="secondary" :loading="saving" @click="saveBook">
            {{ editingBook ? 'Save Changes' : 'Add Book' }}
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- DELETE BOOK DIALOG -->
    <v-dialog v-model="deleteBookDialog" max-width="400" rounded="xl">
      <v-card rounded="xl" class="pa-6">
        <h2 class="dialog-title mb-2">Delete Book</h2>
        <p class="text-grey mb-6">Are you sure you want to delete <strong>{{ bookToDelete?.title }}</strong>? This cannot be undone.</p>
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="deleteBookDialog = false">Cancel</v-btn>
          <v-btn color="error" :loading="deleting" @click="deleteBook">Delete</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" :color="snackbarColor" location="bottom right" :timeout="2500" rounded="lg">
      <v-icon start>{{ snackbarColor === 'error' ? 'mdi-alert-circle' : 'mdi-check-circle' }}</v-icon>
      {{ snackbarMsg }}
    </v-snackbar>

  </v-container>
</template>

<script setup>
  import { ref, onMounted } from 'vue'
  import { api } from '@/services/api'

  const pageSize        = ref(5)
  const pageSizeOptions = [5, 10, 25, 50]

  const books              = ref([])
  const loadingBooks       = ref(false)
  const bookSearch         = ref('')
  const bookCategoryFilter = ref(null)
  const bookPage           = ref(1)
  const bookTotalPages     = ref(1)
  const bookTotalElements  = ref(0)
  let   bookSearchTimeout  = null

  const allCategories = ref([])

  const bookDialog       = ref(false)
  const deleteBookDialog = ref(false)
  const editingBook      = ref(null)
  const bookToDelete     = ref(null)
  const saving           = ref(false)
  const deleting         = ref(false)

  const bookForm = ref({ title: '', author: '', price: null, categoryId: null, description: '', coverUrl: '' })

  const snackbar      = ref(false)
  const snackbarMsg   = ref('')
  const snackbarColor = ref('success')

  async function fetchBooks() {
    loadingBooks.value = true
    try {
      const params = new URLSearchParams({ page: bookPage.value - 1, size: pageSize.value })
      if (bookSearch.value?.trim())         params.append('search', bookSearch.value.trim())
      if (bookCategoryFilter.value != null) params.append('categoryId', bookCategoryFilter.value)
      const data = await api.get(`/admin/books?${params}&sortBy=id&sortDir=asc`, true)
      books.value             = data.content
      bookTotalPages.value    = data.totalPages
      bookTotalElements.value = data.totalElements
    } finally {
      loadingBooks.value = false
    }
  }

  async function fetchAllCategories() {
    try {
      const data = await api.get('/admin/categories?page=0&size=1000', true)
      allCategories.value = data.content
    } catch (err) {
      console.error('Failed to load categories', err)
    }
  }

  function onBookSearchChange(val) {
    bookSearch.value = val ?? ''
    clearTimeout(bookSearchTimeout)
    bookSearchTimeout = setTimeout(() => { bookPage.value = 1; fetchBooks() }, 400)
  }

  function onBookFilterChange(val) {
    bookCategoryFilter.value = val ?? null
    bookPage.value = 1
    fetchBooks()
  }

  function onPageSizeChange() {
    bookPage.value = 1
    fetchBooks()
  }

  function openAddBook() {
    editingBook.value = null
    bookForm.value = { title: '', author: '', price: null, categoryId: null, description: '', coverUrl: '' }
    bookDialog.value = true
  }

  function openEditBook(book) {
    editingBook.value = book
    bookForm.value = {
      title:       book.title,
      author:      book.author,
      price:       book.price,
      categoryId:  book.category?.id ?? null,
      description: book.description,
      coverUrl:    book.coverURL ?? ''
    }
    bookDialog.value = true
  }

  async function saveBook() {
    saving.value = true
    try {
      if (editingBook.value) {
        await api.put(`/admin/books/${editingBook.value.id}`, bookForm.value, true)
        showSnackbar('Book updated successfully')
      } else {
        await api.post('/admin/books', bookForm.value, true)
        showSnackbar('Book added successfully')
      }
      bookDialog.value = false
      await fetchBooks()
    } catch (err) {
      showSnackbar('Something went wrong', 'error')
    } finally {
      saving.value = false
    }
  }

  function confirmDeleteBook(book) {
    bookToDelete.value = book
    deleteBookDialog.value = true
  }

  async function deleteBook() {
    deleting.value = true
    try {
      await api.delete(`/admin/books/${bookToDelete.value.id}`, true)
      showSnackbar('Book deleted successfully')
      deleteBookDialog.value = false
      await fetchBooks()
    } catch (err) {
      showSnackbar('Failed to delete book', 'error')
    } finally {
      deleting.value = false
    }
  }

  function showSnackbar(msg, color = 'success') {
    snackbarMsg.value   = msg
    snackbarColor.value = color
    snackbar.value      = true
  }

  onMounted(() => {
    fetchBooks()
    fetchAllCategories()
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
  .results-count { font-size: 0.9rem; color: #888; }
  .dialog-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.3rem;
    color: #1A1A2E;
  }
  .book-title-cell {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    color: #1A1A2E;
  }
</style>
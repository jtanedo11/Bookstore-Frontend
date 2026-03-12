<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="page-title">Categories</h1>
    </div>

    <div class="d-flex align-center justify-space-between mb-4">
      <p class="results-count">
        {{ categoryTotalElements }} categor{{ categoryTotalElements !== 1 ? 'ies' : 'y' }} total
      </p>
      <div class="d-flex align-center ga-2">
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
        <v-btn color="secondary" @click="openAddCategory">
          <v-icon start>mdi-plus</v-icon>
          Add Category
        </v-btn>
      </div>
    </div>

    <div v-if="loadingCategories" class="d-flex justify-center py-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-card v-else rounded="xl" border>
      <v-table>
        <thead>
          <tr>
            <th>Name</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="categories.length === 0">
            <td colspan="2" class="text-center text-grey py-6">No categories found.</td>
          </tr>
          <tr v-for="category in categories" :key="category.id">
            <td class="category-name-cell">{{ category.name }}</td>
            <td class="text-center">
              <v-btn icon size="small" variant="text" color="primary" @click="openEditCategory(category)">
                <v-icon>mdi-pencil-outline</v-icon>
                <v-tooltip activator="parent">Edit</v-tooltip>
              </v-btn>
              <v-btn icon size="small" variant="text" color="error" @click="confirmDeleteCategory(category)">
                <v-icon>mdi-trash-can-outline</v-icon>
                <v-tooltip activator="parent">Delete</v-tooltip>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <div v-if="categoryTotalPages > 1" class="d-flex justify-center mt-4">
      <v-pagination
        v-model="categoryPage"
        :length="categoryTotalPages"
        :total-visible="5"
        color="primary"
        rounded="lg"
        @update:model-value="fetchCategories"
      />
    </div>

    <!-- ADD / EDIT CATEGORY DIALOG -->
    <v-dialog v-model="categoryDialog" max-width="400" rounded="xl">
      <v-card rounded="xl" class="pa-6">
        <h2 class="dialog-title mb-6">{{ editingCategory ? 'Edit Category' : 'Add New Category' }}</h2>
        <v-text-field
          v-model="categoryForm.name"
          label="Category Name"
          variant="outlined"
          rounded="lg"
          hide-details="auto"
          class="mb-6"
        />
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="categoryDialog = false">Cancel</v-btn>
          <v-btn color="secondary" :loading="savingCategory" @click="saveCategory">
            {{ editingCategory ? 'Save Changes' : 'Add Category' }}
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- DELETE CATEGORY DIALOG -->
    <v-dialog v-model="deleteCategoryDialog" max-width="400" rounded="xl">
      <v-card rounded="xl" class="pa-6">
        <h2 class="dialog-title mb-2">Delete Category</h2>
        <p class="text-grey mb-6">Are you sure you want to delete <strong>{{ categoryToDelete?.name }}</strong>? This cannot be undone.</p>
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="deleteCategoryDialog = false">Cancel</v-btn>
          <v-btn color="error" :loading="deletingCategory" @click="deleteCategory">Delete</v-btn>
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

  const categories            = ref([])
  const loadingCategories     = ref(false)
  const categoryPage          = ref(1)
  const categoryTotalPages    = ref(1)
  const categoryTotalElements = ref(0)

  const categoryDialog       = ref(false)
  const deleteCategoryDialog = ref(false)
  const editingCategory      = ref(null)
  const categoryToDelete     = ref(null)
  const savingCategory       = ref(false)
  const deletingCategory     = ref(false)
  const categoryForm         = ref({ name: '' })

  const snackbar      = ref(false)
  const snackbarMsg   = ref('')
  const snackbarColor = ref('success')

  async function fetchCategories() {
    loadingCategories.value = true
    try {
      const params = new URLSearchParams({ page: categoryPage.value - 1, size: pageSize.value })
      const data = await api.get(`/admin/categories?${params}`, true)
      categories.value            = data.content
      categoryTotalPages.value    = data.totalPages
      categoryTotalElements.value = data.totalElements
    } catch (err) {
      console.error('Failed to load categories', err)
    } finally {
      loadingCategories.value = false
    }
  }

  function onPageSizeChange() {
    categoryPage.value = 1
    fetchCategories()
  }

  function openAddCategory() {
    editingCategory.value = null
    categoryForm.value = { name: '' }
    categoryDialog.value = true
  }

  function openEditCategory(category) {
    editingCategory.value = category
    categoryForm.value = { name: category.name }
    categoryDialog.value = true
  }

  async function saveCategory() {
    savingCategory.value = true
    try {
      if (editingCategory.value) {
        await api.put(`/admin/categories/${editingCategory.value.id}`, categoryForm.value, true)
        showSnackbar('Category updated successfully')
      } else {
        await api.post('/admin/categories', categoryForm.value, true)
        showSnackbar('Category added successfully')
      }
      categoryDialog.value = false
      await fetchCategories()
    } catch (err) {
      showSnackbar(err.message || 'Something went wrong', 'error')
    } finally {
      savingCategory.value = false
    }
  }

  function confirmDeleteCategory(category) {
    categoryToDelete.value = category
    deleteCategoryDialog.value = true
  }

  async function deleteCategory() {
    deletingCategory.value = true
    try {
      await api.delete(`/admin/categories/${categoryToDelete.value.id}`, true)
      showSnackbar('Category deleted successfully')
      deleteCategoryDialog.value = false
      await fetchCategories()
    } catch (err) {
      showSnackbar(err.message || 'Failed to delete category', 'error')
    } finally {
      deletingCategory.value = false
    }
  }

  function showSnackbar(msg, color = 'success') {
    snackbarMsg.value   = msg
    snackbarColor.value = color
    snackbar.value      = true
  }

  onMounted(fetchCategories)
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
  .category-name-cell {
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    color: #1A1A2E;
  }
</style>
<template>
  <v-container class="py-8">

    <div class="mb-6">
      <h1 class="page-title">Users</h1>
    </div>

    <v-row class="mb-4" align="center">
      <v-col cols="12" sm="6">
        <v-text-field
          v-model="userSearch"
          placeholder="Search by name or username..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          rounded="lg"
          hide-details
          clearable
          density="compact"
          @update:model-value="onUserSearchChange"
        />
      </v-col>
      <v-col cols="12" sm="6" class="d-flex align-center justify-end ga-2">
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
        <v-btn color="secondary" @click="openAddUser">
          <v-icon start>mdi-plus</v-icon>
          Add User
        </v-btn>
      </v-col>
    </v-row>

    <p class="results-count mb-3">
      {{ userTotalElements }} user{{ userTotalElements !== 1 ? 's' : '' }} found
    </p>

    <div v-if="loadingUsers" class="d-flex justify-center py-8">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <v-card v-else rounded="xl" border>
      <v-table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Username</th>
            <th>Role</th>
            <th>Status</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="users.length === 0">
            <td colspan="5" class="text-center text-grey py-6">No users found.</td>
          </tr>
          <tr v-for="user in users" :key="user.id" :class="{ 'inactive-row': !user.active }">
            <td>{{ user.firstName ?? '' }} {{ user.lastName ?? '' }}</td>
            <td>{{ user.username ?? '' }}</td>
            <td>
              <v-chip
                v-if="user.role"
                :color=" 'primary' "
                size="x-small"
                variant="tonal"
                label
              >
                {{ formatRole(user.role) }}
              </v-chip>
            </td>
            <td>
              <v-chip
                v-if="user.active !== undefined"
                :color="user.active ? 'success' : 'error'"
                size="x-small"
                variant="tonal"
                label
              >
                {{ user.active ? 'Active' : 'Inactive' }}
              </v-chip>
            </td>
            <td class="text-center">
              <template v-if="user.id !== 1">
                <v-btn icon size="small" variant="text" color="primary" @click="openEditUser(user)">
                  <v-icon>mdi-pencil-outline</v-icon>
                  <v-tooltip activator="parent">Edit</v-tooltip>
                </v-btn>
                <v-btn
                  icon size="small" variant="text"
                  :color="user.active ? 'error' : 'success'"
                  @click="confirmToggle(user)"
                >
                  <v-icon>{{ user.active ? 'mdi-account-off-outline' : 'mdi-account-check-outline' }}</v-icon>
                  <v-tooltip activator="parent">{{ user.active ? 'Deactivate' : 'Activate' }}</v-tooltip>
                </v-btn>
              </template>
              <span v-else class="text-grey text-caption">—</span>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <div v-if="userTotalPages > 1" class="d-flex justify-center mt-4">
      <v-pagination
        v-model="userPage"
        :length="userTotalPages"
        :total-visible="5"
        color="primary"
        rounded="lg"
        @update:model-value="fetchUsers"
      />
    </div>

    <!-- ADD USER DIALOG -->
    <v-dialog v-model="userDialog" max-width="480" rounded="xl">
      <v-card rounded="xl" class="pa-6">
        <h2 class="dialog-title mb-6">Add New User</h2>
        <v-text-field v-model="userForm.firstName" label="First Name" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field v-model="userForm.lastName" label="Last Name" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field v-model="userForm.username" label="Username" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field v-model="userForm.password" label="Password" type="password" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-select
          v-model="userForm.role"
          :items="[{ title: 'User', value: 'user' }, { title: 'Admin', value: 'admin' }]"
          item-title="title"
          item-value="value"
          label="Role"
          variant="outlined"
          rounded="lg"
          hide-details="auto"
          class="mb-6"
        />
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="userDialog = false">Cancel</v-btn>
          <v-btn color="secondary" :loading="savingUser" @click="saveUser">Add User</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- EDIT USER DIALOG -->
    <v-dialog v-model="editUserDialog" max-width="480" rounded="xl">
      <v-card rounded="xl" class="pa-6">
        <h2 class="dialog-title mb-6">Edit User</h2>
        <v-text-field v-model="editUserForm.firstName" label="First Name" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field v-model="editUserForm.lastName" label="Last Name" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field v-model="editUserForm.username" label="Username" variant="outlined" rounded="lg" hide-details="auto" class="mb-4" />
        <v-text-field
          v-model="editUserForm.password"
          label="New Password (leave blank to keep current)"
          type="password"
          variant="outlined"
          rounded="lg"
          hide-details="auto"
          class="mb-4"
        />
        <v-select
          v-model="editUserForm.role"
          :items="[{ title: 'User', value: 'user' }, { title: 'Admin', value: 'admin' }]"
          item-title="title"
          item-value="value"
          label="Role"
          variant="outlined"
          rounded="lg"
          hide-details="auto"
          class="mb-6"
        />
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="editUserDialog = false">Cancel</v-btn>
          <v-btn color="secondary" :loading="savingEditUser" @click="saveEditUser">Save Changes</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- TOGGLE ACTIVE CONFIRMATION DIALOG -->
    <v-dialog v-model="toggleDialog" max-width="400" rounded="xl">
      <v-card rounded="xl" class="pa-6">
        <h2 class="dialog-title mb-2">
          {{ userToToggle?.active ? 'Deactivate User' : 'Activate User' }}
        </h2>
        <p class="text-grey mb-6">
          Are you sure you want to
          <strong>{{ userToToggle?.active ? 'deactivate' : 'activate' }}&nbsp</strong>
          <strong>{{ userToToggle?.username }}</strong>?
          <span v-if="userToToggle?.active"> They will no longer be able to log in.</span>
        </p>
        <div class="d-flex ga-3 justify-end">
          <v-btn variant="text" @click="toggleDialog = false">Cancel</v-btn>
          <v-btn
            :color="userToToggle?.active ? 'error' : 'success'"
            :loading="togglingUser"
            @click="toggleUserActive"
          >
            {{ userToToggle?.active ? 'Deactivate' : 'Activate' }}
          </v-btn>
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

  const users             = ref([])
  const loadingUsers      = ref(false)
  const userSearch        = ref('')
  const userPage          = ref(1)
  const userTotalPages    = ref(1)
  const userTotalElements = ref(0)
  let   userSearchTimeout = null

  const userDialog       = ref(false)
  const editUserDialog   = ref(false)
  const toggleDialog     = ref(false)
  const editingUser      = ref(null)
  const userToToggle     = ref(null)
  const savingUser       = ref(false)
  const savingEditUser   = ref(false)
  const togglingUser     = ref(false)

  const userForm     = ref({ firstName: '', lastName: '', username: '', password: '', role: 'user' })
  const editUserForm = ref({ firstName: '', lastName: '', username: '', password: '', role: 'user' })

  const snackbar      = ref(false)
  const snackbarMsg   = ref('')
  const snackbarColor = ref('success')

  function formatRole(role) {
    return role.charAt(0).toUpperCase() + role.slice(1)
  }

  async function fetchUsers() {
    loadingUsers.value = true
    try {
      const params = new URLSearchParams({ page: userPage.value - 1, size: pageSize.value })
      if (userSearch.value?.trim()) params.append('search', userSearch.value.trim())
      const data = await api.get(`/admin/users?${params}&sortBy=id&sortDir=asc`, true)
      users.value             = data.content
      userTotalPages.value    = data.totalPages
      userTotalElements.value = data.totalElements
    } finally {
      loadingUsers.value = false
    }
  }

  function onUserSearchChange(val) {
    userSearch.value = val ?? ''
    clearTimeout(userSearchTimeout)
    userSearchTimeout = setTimeout(() => { userPage.value = 1; fetchUsers() }, 400)
  }

  function onPageSizeChange() {
    userPage.value = 1
    fetchUsers()
  }

  function openAddUser() {
    userForm.value = { firstName: '', lastName: '', username: '', password: '', role: 'user' }
    userDialog.value = true
  }

  async function saveUser() {
    savingUser.value = true
    try {
      await api.post('/admin/users', userForm.value, true)
      showSnackbar('User added successfully')
      await fetchUsers()
      userDialog.value = false
    } catch (err) {
      showSnackbar(err.message || 'Failed to add user', 'error')
    } finally {
      savingUser.value = false
    }
  }

  function openEditUser(user) {
    editingUser.value = user
    editUserForm.value = {
      firstName: user.firstName,
      lastName:  user.lastName,
      username:  user.username,
      password:  '',
      role:      user.role
    }
    editUserDialog.value = true
  }

  async function saveEditUser() {
    savingEditUser.value = true
    try {
      await api.put(`/admin/users/${editingUser.value.id}`, editUserForm.value, true)
      showSnackbar('User updated successfully')
      await fetchUsers()
      editUserDialog.value = false
    } catch (err) {
      showSnackbar(err.message || 'Failed to update user', 'error')
    } finally {
      savingEditUser.value = false
    }
  }

  function confirmToggle(user) {
    userToToggle.value = user
    toggleDialog.value = true
  }

  async function toggleUserActive() {
    togglingUser.value = true
    try {
      await api.patch(`/admin/users/${userToToggle.value.id}/toggle-active`, {}, true)
      const action = userToToggle.value.active ? 'deactivated' : 'activated'
      showSnackbar(`User ${action} successfully`)
      await fetchUsers()
      toggleDialog.value = false
    } catch (err) {
      showSnackbar(err.message || 'Failed to update user status', 'error')
    } finally {
      togglingUser.value = false
    }
  }

  function showSnackbar(msg, color = 'success') {
    snackbarMsg.value   = msg
    snackbarColor.value = color
    snackbar.value      = true
  }

  onMounted(fetchUsers)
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
  .inactive-row {
    opacity: 0.5;
  }
</style>
<template>
  <v-container fluid class="d-flex align-center justify-center" style="min-height: 100vh;">
    <v-row justify="center" class="w-100">
      <v-col cols="12" sm="10" md="8" lg="6" xl="5">
        <div class="text-center mb-8">
          <h1 class="page-title">Login to Bookstore</h1>
        </div>

        <v-card rounded="xl" border class="pa-6">
          <v-alert
            v-if="errorMsg"
            type="error"
            variant="tonal"
            rounded="lg"
            class="mb-6"
            closable
            @click:close="errorMsg = ''"
          >
            {{ errorMsg }}
          </v-alert>

          <v-form ref="formRef" v-model="valid" @submit.prevent="handleLogin">
            <v-text-field
              v-model="form.username"
              label="Username"
              :rules="rules.username"
              variant="outlined"
              rounded="lg"
              hide-details="auto"
              class="mb-4"
              prepend-inner-icon="mdi-account-outline"
            />

            <v-text-field
              v-model="form.password"
              label="Password"
              :rules="rules.password"
              :type="showPassword ? 'text' : 'password'"
              variant="outlined"
              rounded="lg"
              hide-details="auto"
              class="mb-6"
              prepend-inner-icon="mdi-lock-outline"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              @click:append-inner="showPassword = !showPassword"
            />

            <v-btn
              type="submit"
              color="secondary"
              size="large"
              block
              :loading="loading"
              :disabled="!valid || loading"
            >
              Login
            </v-btn>
          </v-form>

          <p class="text-center mt-6 text-body-2">
            Don't have an account?
            <router-link to="/register" class="register-link">Register</router-link>
          </p>

        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
  import { ref, reactive } from 'vue'
  import { useRouter } from 'vue-router'
  import { login } from '@/services/authService'
  import { useAuthStore } from '@/stores/auth'
  import { useCartStore } from '@/stores/cart'

  const router   = useRouter()
  const formRef  = ref(null)
  const valid    = ref(false)
  const loading  = ref(false)
  const errorMsg = ref('')
  const showPassword = ref(false)
  const authStore = useAuthStore()
  const cartStore = useCartStore()

  const form = reactive({
    username: '',
    password: '',
  })

  const rules = {
    username: [(v) => !!v || 'Username is required'],
    password: [(v) => !!v || 'Password is required'],
  }

  async function handleLogin() {
    const { valid: isValid } = await formRef.value.validate()
    if (!isValid) return

    loading.value = true
    errorMsg.value = ''

    try {
      const data = await login({
        username: form.username,
        password: form.password,
      })

      // Save token and role to store
      authStore.loginUser(data.token, data.role)
      await cartStore.fetchCart()  

      // Redirect
      if (data.role === 'admin') {
        router.push('/admin')
      } else {
        router.push('/')
      }
    } catch (err) {
      errorMsg.value = err.message || 'Invalid username or password.'
    } finally {
      loading.value = false
    }
  }
</script>

<style scoped>
  .page-title {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 2rem;
    letter-spacing: -0.02em;
    color: #1A1A2E;
  }
  .page-subtitle {
    color: #888;
    font-size: 1rem;
  }
  .register-link {
    color: #1A1A2E;
    font-weight: 700;
    text-decoration: none;
  }
  .register-link:hover {
    color: #E94560;
  }
</style>
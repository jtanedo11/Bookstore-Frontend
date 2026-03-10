<template>
  <v-container fluid class="d-flex align-center justify-center" style="min-height: 100vh;">
    <v-row justify="center" class="w-100">
    <v-col cols="12" sm="10" md="8" lg="6" xl="5">

      <!-- Title -->
      <div class="text-center mb-8">
        <h1 class="page-title">Create Account</h1>
      </div>

      <v-card rounded="xl" border class="pa-6">

        <!-- Success Alert -->
        <v-alert
          v-if="success"
          type="success"
          variant="tonal"
          rounded="lg"
          class="mb-6"
        >
          Account created! Redirecting to login...
        </v-alert>

        <!-- Error Alert -->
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

        <v-form ref="formRef" v-model="valid" @submit.prevent="handleRegister">

          <!-- First Name + Last Name -->
          <v-row>
            <v-col cols="6" class="pb-0">
              <v-text-field
                v-model="form.firstName"
                label="First Name"
                :rules="rules.firstName"
                variant="outlined"
                rounded="lg"
                hide-details="auto"
                class="mb-4"
              />
            </v-col>
            <v-col cols="6" class="pb-0">
              <v-text-field
                v-model="form.lastName"
                label="Last Name"
                :rules="rules.lastName"
                variant="outlined"
                rounded="lg"
                hide-details="auto"
                class="mb-4"
              />
            </v-col>
          </v-row>

          <!-- Username -->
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

          <!-- Password -->
          <v-text-field
            v-model="form.password"
            label="Password"
            :rules="rules.password"
            :type="showPassword ? 'text' : 'password'"
            variant="outlined"
            rounded="lg"
            hide-details="auto"
            class="mb-4"
            prepend-inner-icon="mdi-lock-outline"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showPassword = !showPassword"
          />

          <!-- Confirm Password -->
          <v-text-field
            v-model="form.confirmPassword"
            label="Confirm Password"
            :rules="rules.confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            variant="outlined"
            rounded="lg"
            hide-details="auto"
            class="mb-6"
            prepend-inner-icon="mdi-lock-check-outline"
            :append-inner-icon="showConfirmPassword ? 'mdi-eye-off' : 'mdi-eye'"
            @click:append-inner="showConfirmPassword = !showConfirmPassword"
          />

          <!-- Submit Button -->
          <v-btn
            type="submit"
            color="primary"
            size="large"
            block
            :loading="loading"
            :disabled="!valid || loading"
          >
            Create Account
          </v-btn>

        </v-form>

        <!-- Login Link -->
        <p class="text-center mt-6 text-body-2">
          Already have an account?
          <router-link to="/login" class="login-link">Login</router-link>
        </p>

      </v-card>
    </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { register } from '@/services/authService'

const router  = useRouter()
const formRef = ref(null)
const valid   = ref(false)
const loading = ref(false)
const success = ref(false)
const errorMsg = ref('')
const showPassword        = ref(false)
const showConfirmPassword = ref(false)

const form = reactive({
  firstName:       '',
  lastName:        '',
  username:        '',
  password:        '',
  confirmPassword: '',
})

const rules = {
  firstName: [(v) => !!v || 'First name is required'],
  lastName:  [(v) => !!v || 'Last name is required'],
  username:  [
    (v) => !!v || 'Username is required',
    (v) => v.length >= 3 || 'At least 3 characters',
  ],
  password: [
    (v) => !!v || 'Password is required',
    (v) => v.length >= 8 || 'At least 8 characters',
  ],
  confirmPassword: [
    (v) => !!v || 'Please confirm your password',
    (v) => v === form.password || 'Passwords do not match',
  ],
}

    async function handleRegister() {
        const { valid: isValid } = await formRef.value.validate()
        if (!isValid) return

        loading.value = true
        errorMsg.value = ''

    try {
        const data = await register({
        firstName: form.firstName,
        lastName:  form.lastName,
        username:  form.username,
        password:  form.password,
        })
        console.log('Registered:', data)
        success.value = true
        setTimeout(() => router.push('/login'), 1500)
    } catch (err) {
        console.log('Error:', err)
        errorMsg.value = err.message || 'Registration failed. Please try again.'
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
.login-link {
  color: #1A1A2E;
  font-weight: 700;
  text-decoration: none;
}
.login-link:hover {
  color: #E94560;
}
</style>
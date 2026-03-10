import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {

  const token = ref(localStorage.getItem('token') || null)

  const isLoggedIn = computed(() => !!token.value)

  function loginUser(newToken) {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  function logoutUser() {
    token.value = null
    localStorage.removeItem('token')
  }

  return { token, isLoggedIn, loginUser, logoutUser }
})
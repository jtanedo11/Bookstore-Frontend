import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getCart } from '@/services/cartService'

export const useCartStore = defineStore('cart', () => {

    const cart = ref(null)

    const cartCount = computed(() =>
        cart.value?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0
    )

    async function fetchCart() {
        try {
            const result = await getCart()
            cart.value = result
        } catch (err) {
            cart.value = null
        }
    }

    function clearCart() {
        cart.value = null
    }

    return { cart, cartCount, fetchCart, clearCart }
})
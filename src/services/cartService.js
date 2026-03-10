import { api } from './api'

// Get current user's cart
export const getCart = () => api.get('/cart', true)

// Add item to cart
export const addToCart = (bookId, quantity) =>
  api.post('/cart/items', { bookId, quantity }, true)

// Update quantity of a cart item
export const updateCartItem = (bookId, quantity) =>
  api.put(`/cart/my-cart/${bookId}?quantity=${quantity}`, null, true)

// Remove item from cart
export const removeFromCart = (bookId) =>
  api.delete(`/cart/my-cart/${bookId}`, true)
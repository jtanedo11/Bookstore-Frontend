import { api } from './api'

export const getCart = () => api.get('/cart', true)

export const addToCart = (bookId, quantity) =>
  api.post('/cart/items', { bookId, quantity }, true)

export const updateCartItem = (bookId, quantity) =>
  api.put(`/cart/my-cart/${bookId}?quantity=${quantity}`, null, true)

export const removeFromCart = (bookId) =>
  api.delete(`/cart/my-cart/${bookId}`, true)
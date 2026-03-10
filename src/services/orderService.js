import { api } from './api'

// Place order (checkout)
export const checkout = () => api.post('/order/checkout', null, true)

// Get all orders for current user
export const getMyOrders = () => api.get('/order/my-orders', true)

// Get specific order by id
export const getOrderById = (id) => api.get(`/order/${id}`, true)
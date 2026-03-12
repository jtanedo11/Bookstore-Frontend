import { api } from './api'

export const checkout = () => api.post('/order/checkout', null, true)

export const getMyOrders = () => api.get('/order/my-orders', true)

export const getOrderById = (id) => api.get(`/order/${id}`, true)

export const getAllOrders = () => api.get('/admin/orders', true)
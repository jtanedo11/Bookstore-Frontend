import { api } from './api'

export const getCategories = () => api.get('/admin/categories', true)
import api from './api'

export const getBooks = () => api.get('/books')
export const getBookById = (id) => api.get(`/books/${id}`)
export const searchBooks = (query) => api.get(`/books/search?q=${query}`)
export const filterByCategory = (categoryId) => api.get(`/books/filter?categoryId=${categoryId}`)
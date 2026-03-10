import { api } from './api'

export const getBooks         = ()     => api.get('/books')
export const getBookById      = (id)   => api.get(`/books/${id}`)
export const searchBooks      = (q)    => api.get(`/books/search?q=${q}`)
export const filterByCategory = (id)   => api.get(`/books/filter?categoryId=${id}`)
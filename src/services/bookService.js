import { api } from './api'

export const getBooks = (page = 0, size = 12) =>
    api.get(`/books?page=${page}&size=${size}`)

export const getBookById = (id) =>
    api.get(`/books/${id}`)

export const searchBooks = (q) =>
    api.get(`/books/search?q=${q}`)

export const filterByCategory = (categoryId, page = 0, size = 12) =>
    api.get(`/books/filter?categoryId=${categoryId}&page=${page}&size=${size}`)
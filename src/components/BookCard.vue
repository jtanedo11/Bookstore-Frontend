<template>
    <v-card
        class="book-card h-100 d-flex flex-column"
        rounded="xl"
        border
        hover
        @click="goToBook"
    >
    <!-- Cover Image -->
    <v-img
        :src="`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`"
        :alt="book.title"
        height="220"
        cover
    />

    <!-- Info -->
    <v-card-text class="pa-3 d-flex flex-column flex-grow-1 justify-end">

      <!-- Title -->
      <p class="book-title mb-1">{{ book.title }}</p>

      <!-- Price -->
      <p class="book-price">₱{{ Number(book.price).toFixed(2) }}</p>

    </v-card-text>
  </v-card>
</template>

<script setup>
import { useRouter } from 'vue-router'

const props = defineProps({
  book: {
    type: Object,
    required: true,
    // Expected shape: { id, title, price, coverImage }
  },
})

const router = useRouter()
const fallbackCover = 'https://placehold.co/300x400?text=No+Cover'

function goToBook() {
  router.push(`/books/${props.book.id}`)
}
</script>

<style scoped>
.book-card {
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  border-color: #eee !important;
}
.book-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0,0,0,0.1) !important;
}

.cover-img {
  border-radius: 12px 12px 0 0;
  transition: transform 0.3s ease;
}
.book-card:hover .cover-img {
  transform: scale(1.03);
}

.book-title {
  font-family: 'Syne', sans-serif;
  font-weight: 700;
  font-size: 0.95rem;
  color: #1A1A2E;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-price {
  font-family: 'Syne', sans-serif;
  font-weight: 800;
  font-size: 1rem;
  color: #E94560;
  margin: 0;
}
</style>
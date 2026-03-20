<template>
  <section>
    <h2>文章列表</h2>
    <ul>
      <li v-for="item in posts" :key="item.id">
        <RouterLink :to="`/posts/${item.slug}`">{{ item.title }}</RouterLink>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '../services/api';

const posts = ref([]);

onMounted(async () => {
  const data = await api.publicPosts();
  posts.value = data.list || [];
});
</script>

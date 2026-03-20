<template>
  <section>
    <h2>最新视频</h2>
    <ul>
      <li v-for="item in videos" :key="item.id">
        <RouterLink :to="`/videos/${item.slug}`">{{ item.title }}</RouterLink>
      </li>
    </ul>

    <h2>最新文章</h2>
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

const videos = ref([]);
const posts = ref([]);

onMounted(async () => {
  const [v, p] = await Promise.all([api.publicVideos(), api.publicPosts()]);
  videos.value = v.list || [];
  posts.value = p.list || [];
});
</script>

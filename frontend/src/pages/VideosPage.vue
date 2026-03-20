<template>
  <section>
    <h2>视频列表</h2>
    <ul>
      <li v-for="item in videos" :key="item.id">
        <RouterLink :to="`/videos/${item.slug}`">{{ item.title }}</RouterLink>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '../services/api';

const videos = ref([]);

onMounted(async () => {
  const data = await api.publicVideos();
  videos.value = data.list || [];
});
</script>

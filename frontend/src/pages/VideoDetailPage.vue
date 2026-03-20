<template>
  <section class="content-page" v-if="item">
    <article class="surface-card">
      <span class="badge">品牌视频</span>
      <h2 class="section-title" style="margin-top: 8px;">{{ item.title }}</h2>
      <p style="margin-top: 10px;">{{ item.description }}</p>
      <video style="margin-top: 16px; width: 100%; border-radius: 14px;" controls :src="item.video_url" :poster="item.cover_url || undefined" />
      <article style="margin-top: 16px;" v-html="item.content_html || ''"></article>
    </article>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../services/api';

const route = useRoute();
const item = ref(null);

onMounted(async () => {
  item.value = await api.publicVideoDetail(route.params.slug);
});
</script>

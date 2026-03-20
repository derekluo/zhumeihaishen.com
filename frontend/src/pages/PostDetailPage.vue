<template>
  <section class="content-page" v-if="item">
    <article class="surface-card">
      <span class="badge">资讯文章</span>
      <h2 class="section-title" style="margin-top: 8px;">{{ item.title }}</h2>
      <p style="margin-top: 10px;" v-if="item.summary">{{ item.summary }}</p>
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
  item.value = await api.publicPostDetail(route.params.slug);
});
</script>

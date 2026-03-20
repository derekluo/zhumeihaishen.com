<template>
  <section class="content-page">
    <div class="section-head">
      <div>
        <h2 class="section-title">品牌视频</h2>
        <p class="section-desc">展示海参产地、工艺流程与客户案例，帮助采购决策。</p>
      </div>
    </div>

    <div class="list-grid">
      <article class="surface-card" v-for="item in videos" :key="item.id">
        <h3>{{ item.title }}</h3>
        <p>{{ item.description || '查看详细视频与图文说明。' }}</p>
        <div class="hero-actions">
          <RouterLink class="btn btn-primary" :to="`/videos/${item.slug}`">查看视频</RouterLink>
        </div>
      </article>
    </div>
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

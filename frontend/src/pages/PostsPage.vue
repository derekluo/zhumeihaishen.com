<template>
  <section class="content-page">
    <div class="section-head">
      <div>
        <h2 class="section-title">海参资讯</h2>
        <p class="section-desc">围绕营养科普、食用方法、礼赠趋势与行业洞察持续更新。</p>
      </div>
    </div>
    <div class="list-grid">
      <article class="surface-card" v-for="item in posts" :key="item.id">
        <span class="badge">{{ item.published_at ? item.published_at.slice(0, 10) : '未发布' }}</span>
        <h3>{{ item.title }}</h3>
        <p>{{ item.excerpt || item.summary || '点击查看完整内容。' }}</p>
        <div class="hero-actions">
          <RouterLink class="btn btn-primary" :to="`/posts/${item.slug}`">阅读全文</RouterLink>
        </div>
      </article>
    </div>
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

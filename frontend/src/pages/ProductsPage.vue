<template>
  <section class="content-page">
    <div class="section-head">
      <div>
        <h2 class="section-title">海参产品</h2>
        <p class="section-desc">支持家庭滋补、企业礼赠、渠道分销三类合作场景。</p>
      </div>
    </div>

    <div class="product-grid">
      <article class="surface-card" v-for="item in products" :key="item.id">
        <span class="badge">{{ item.featured ? '精选' : '常规' }}</span>
        <h3>{{ item.title }}</h3>
        <p>{{ item.subtitle || item.summary || '高品质海参产品' }}</p>
        <p>产地：{{ item.origin || '辽东湾' }}</p>
        <div class="tag-row">
          <span v-for="v in (item.variants || []).slice(0, 3)" :key="v.id">{{ v.name }}</span>
        </div>
        <div class="hero-actions">
          <RouterLink class="btn btn-primary" :to="`/products/${item.slug}`">规格与询价</RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '../services/api';

const products = ref([]);

onMounted(async () => {
  const data = await api.publicProducts();
  products.value = data.list || [];
});
</script>

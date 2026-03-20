<template>
  <section>
    <div class="hero">
      <span class="hero-kicker">辽东湾原产 · 礼赠级海参</span>
      <h1>把深海营养，做成可验证、可交付、可复购的品牌海参</h1>
      <p>参曜海参聚焦企业团购与家庭滋补场景，覆盖干参、即食参与礼盒定制，提供检测报告、批次溯源与全程冷链支持。</p>
      <div class="hero-actions">
        <RouterLink class="btn btn-primary" to="/products">查看产品体系</RouterLink>
        <RouterLink class="btn btn-secondary" to="/contact">获取企业报价</RouterLink>
      </div>
    </div>

    <section class="section">
      <div class="section-head">
        <h2 class="section-title">品牌保障指标</h2>
      </div>
      <div class="metric-grid">
        <article class="surface-card" v-for="item in metrics" :key="item.label">
          <h3>{{ item.value }}</h3>
          <p>{{ item.label }}</p>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div>
          <h2 class="section-title">精选海参产品</h2>
          <p class="section-desc">优先展示后台设置为 featured 的产品，支持多规格询价。</p>
        </div>
        <RouterLink class="btn btn-secondary" to="/products">查看全部</RouterLink>
      </div>
      <div class="product-grid">
        <article class="surface-card" v-for="item in featuredProducts" :key="item.id">
          <span class="badge">精选</span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.subtitle || item.summary || '高端礼赠与家庭滋补双场景覆盖。' }}</p>
          <div class="tag-row">
            <span v-for="v in (item.variants || []).slice(0, 3)" :key="v.id">{{ v.name }}</span>
          </div>
          <div class="hero-actions">
            <RouterLink class="btn btn-primary" :to="`/products/${item.slug}`">查看详情</RouterLink>
          </div>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2 class="section-title">最新内容</h2>
      </div>
      <div class="list-grid">
        <article class="surface-card">
          <h3>海参资讯</h3>
          <p v-if="!posts.length">暂无内容。</p>
          <ul v-else>
            <li v-for="item in posts.slice(0, 4)" :key="item.id">
              <RouterLink :to="`/posts/${item.slug}`">{{ item.title }}</RouterLink>
            </li>
          </ul>
        </article>
        <article class="surface-card">
          <h3>品牌视频</h3>
          <p v-if="!videos.length">暂无内容。</p>
          <ul v-else>
            <li v-for="item in videos.slice(0, 4)" :key="item.id">
              <RouterLink :to="`/videos/${item.slug}`">{{ item.title }}</RouterLink>
            </li>
          </ul>
        </article>
      </div>
    </section>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '../services/api';

const products = ref([]);
const posts = ref([]);
const videos = ref([]);

const metrics = [
  { value: '100%', label: '批次检测报告可追溯' },
  { value: '48H', label: '重点城市冷链发出' },
  { value: '7x12', label: '商务顾问在线服务' },
  { value: '3+', label: '企业礼赠定制档位' }
];

const featuredProducts = computed(() =>
  products.value.filter((item) => item.featured).slice(0, 4).length
    ? products.value.filter((item) => item.featured).slice(0, 4)
    : products.value.slice(0, 4)
);

onMounted(async () => {
  const [productData, postData, videoData] = await Promise.all([
    api.publicProducts(),
    api.publicPosts(),
    api.publicVideos()
  ]);
  products.value = productData.list || [];
  posts.value = postData.list || [];
  videos.value = videoData.list || [];
});
</script>

<template>
  <div :class="route.meta.admin ? 'admin-shell' : 'site-shell'">
    <header v-if="!route.meta.admin" class="site-header">
      <div class="site-header-inner">
        <RouterLink class="brand" to="/">
          <span class="brand-mark">SEA</span>
          <span>
            <strong>参曜海参</strong>
            <small>东方深海滋补品牌</small>
          </span>
        </RouterLink>
        <nav class="site-nav">
          <RouterLink to="/">首页</RouterLink>
          <RouterLink to="/products">海参产品</RouterLink>
          <RouterLink to="/posts">海参资讯</RouterLink>
          <RouterLink to="/videos">品牌视频</RouterLink>
          <RouterLink to="/contact">企业团购</RouterLink>
        </nav>
        <RouterLink class="site-cta" to="/contact">立即询价</RouterLink>
      </div>
    </header>

    <main :class="route.meta.admin ? 'admin-main' : 'site-main'">
      <RouterView />
    </main>

    <footer v-if="!route.meta.admin" class="site-footer">
      <div class="site-footer-inner">
        <p>参曜海参 · 辽东湾原产地 · 全程冷链与检测报告可溯源</p>
        <p>咨询热线：400-800-6688 · 企业团购：sales@shenyao.example.com</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { RouterLink, RouterView, useRoute } from 'vue-router';

const route = useRoute();
</script>

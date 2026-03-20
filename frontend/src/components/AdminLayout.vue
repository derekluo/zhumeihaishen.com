<template>
  <section class="admin-layout">
    <header>
      <div class="row-between">
        <h2>参曜海参 · 内容管理后台</h2>
        <button class="ghost" @click="logout">退出</button>
      </div>

      <nav class="tabs" style="margin-top: 12px;">
        <RouterLink to="/admin/products">产品</RouterLink>
        <RouterLink to="/admin/inquiries">询价线索</RouterLink>
        <RouterLink to="/admin/posts">资讯</RouterLink>
        <RouterLink to="/admin/videos">视频</RouterLink>
        <RouterLink to="/admin/media">媒体库</RouterLink>
      </nav>
    </header>

    <slot />
  </section>
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router';
import { api } from '../services/api';
import { clearToken } from '../services/auth';

const router = useRouter();

async function logout() {
  try {
    await api.logout();
  } catch (_err) {
    // ignore
  }
  clearToken();
  router.push('/admin/login');
}
</script>

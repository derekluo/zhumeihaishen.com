<template>
  <section>
    <div class="row-between">
      <h2>CMS 后台</h2>
      <button class="ghost" @click="logout">退出</button>
    </div>

    <nav class="tabs">
      <RouterLink to="/admin/posts">文章</RouterLink>
      <RouterLink to="/admin/videos">视频</RouterLink>
      <RouterLink to="/admin/media">媒体库</RouterLink>
    </nav>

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

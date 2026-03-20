<template>
  <div class="layout">
    <header class="header">
      <h1>Qiniu Video Site</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/videos">视频</RouterLink>
        <RouterLink to="/posts">文章</RouterLink>
        <RouterLink to="/admin">后台</RouterLink>
      </nav>
    </header>
    <main>
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

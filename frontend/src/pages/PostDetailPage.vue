<template>
  <section v-if="item">
    <h2>{{ item.title }}</h2>
    <article v-html="item.content_html || ''"></article>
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

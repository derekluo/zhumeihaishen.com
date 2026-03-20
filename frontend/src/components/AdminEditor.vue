<template>
  <div class="card">
    <h3>{{ title }}</h3>
    <form @submit.prevent="$emit('submit')">
      <slot />
      <div class="actions">
        <button type="submit">保存</button>
        <button type="button" class="ghost" @click="$emit('reset')">重置</button>
      </div>
    </form>
  </div>
</template>

<script setup>
defineProps({ title: { type: String, required: true } });
defineEmits(['submit', 'reset']);
</script>

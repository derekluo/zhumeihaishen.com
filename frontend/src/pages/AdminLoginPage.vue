<template>
  <section class="admin-login">
    <h2>后台登录</h2>
    <form @submit.prevent="submit">
      <label>
        用户名
        <input v-model="username" required />
      </label>
      <label>
        密码
        <input v-model="password" type="password" required />
      </label>
      <button type="submit">登录</button>
    </form>
    <p class="error" v-if="error">{{ error }}</p>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../services/api';
import { saveToken } from '../services/auth';

const router = useRouter();
const username = ref('admin');
const password = ref('');
const error = ref('');

async function submit() {
  error.value = '';
  try {
    const data = await api.login(username.value, password.value);
    saveToken(data.accessToken, data.expiresIn);
    router.push('/admin');
  } catch (err) {
    error.value = err.message || '登录失败';
  }
}
</script>

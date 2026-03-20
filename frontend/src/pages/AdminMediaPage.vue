<template>
  <AdminLayout>
    <h3>媒体库</h3>
    <div class="card">
      <label>
        上传媒体
        <input type="file" accept="image/*,video/*" @change="uploadFile" />
      </label>
      <p class="error" v-if="error">{{ error }}</p>
    </div>

    <div class="card" style="margin-top: 12px;">
      <table>
        <thead><tr><th>ID</th><th>类型</th><th>文件名</th><th>URL</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="item in list" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.type }}</td>
            <td>{{ item.origin_filename }}</td>
            <td><a :href="item.url" target="_blank" rel="noreferrer">查看</a></td>
            <td><button class="danger" @click="remove(item.id)">删除</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </AdminLayout>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import AdminLayout from '../components/AdminLayout.vue';
import { api, uploadToQiniu } from '../services/api';

const list = ref([]);
const error = ref('');

async function load() {
  const data = await api.adminMedia('page=1&pageSize=200');
  list.value = data.list || [];
}

async function uploadFile(event) {
  error.value = '';
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    await uploadToQiniu(file);
    await load();
  } catch (err) {
    error.value = err.message || '上传失败';
  }
}

async function remove(id) {
  await api.deleteMedia(id);
  await load();
}

onMounted(load);
</script>

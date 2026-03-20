<template>
  <AdminLayout>
    <div class="row-between">
      <h3>视频列表</h3>
      <RouterLink class="button-link" to="/admin/videos/new">新建视频</RouterLink>
    </div>
    <div class="card">
      <table>
        <thead><tr><th>ID</th><th>标题</th><th>状态</th><th>发布时间</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="item in list" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.title }}</td>
            <td>{{ item.status }}</td>
            <td>{{ item.published_at || '-' }}</td>
            <td>
              <RouterLink class="button-inline" :to="`/admin/videos/${item.id}/edit`">编辑</RouterLink>
              <button class="danger" @click="remove(item.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </AdminLayout>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import AdminLayout from '../components/AdminLayout.vue';
import { api } from '../services/api';

const list = ref([]);

async function load() {
  const data = await api.adminVideos('page=1&pageSize=100');
  list.value = data.list || [];
}

async function remove(id) {
  await api.deleteVideo(id);
  await load();
}

onMounted(load);
</script>

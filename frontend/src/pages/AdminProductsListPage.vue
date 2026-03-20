<template>
  <AdminLayout>
    <div class="row-between">
      <h3>产品列表</h3>
      <RouterLink class="button-link" to="/admin/products/new">新建产品</RouterLink>
    </div>
    <div class="card">
      <table>
        <thead><tr><th>ID</th><th>标题</th><th>状态</th><th>精选</th><th>发布时间</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="item in list" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.title }}</td>
            <td>{{ item.status }}</td>
            <td>{{ item.featured ? '是' : '否' }}</td>
            <td>{{ item.published_at || '-' }}</td>
            <td class="actions">
              <RouterLink class="button-inline" :to="`/admin/products/${item.id}/edit`">编辑</RouterLink>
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
  const data = await api.adminProducts('page=1&pageSize=100');
  list.value = data.list || [];
}

async function remove(id) {
  await api.deleteProduct(id);
  await load();
}

onMounted(load);
</script>

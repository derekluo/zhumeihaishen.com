<template>
  <AdminLayout>
    <div class="row-between">
      <h3>询价线索</h3>
      <button class="ghost" @click="load">刷新</button>
    </div>

    <div class="card">
      <table>
        <thead>
          <tr><th>ID</th><th>客户</th><th>产品/规格</th><th>联系方式</th><th>状态</th><th>创建时间</th><th>操作</th></tr>
        </thead>
        <tbody>
          <tr v-for="item in list" :key="item.id">
            <td>{{ item.id }}</td>
            <td>
              {{ item.customer_name }}<br />
              <small>{{ item.company || '-' }}</small>
            </td>
            <td>{{ item.product_title || '-' }} / {{ item.variant_name || '-' }}</td>
            <td>{{ item.phone }}<br /><small>{{ item.wechat || '-' }}</small></td>
            <td>{{ item.status }}</td>
            <td>{{ item.created_at }}</td>
            <td class="actions">
              <button class="ghost" @click="selectItem(item)">详情</button>
              <button class="ghost" @click="setStatus(item, 'contacted')">已联系</button>
              <button class="ghost" @click="setStatus(item, 'closed')">已关闭</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card" v-if="selected">
      <h4>线索详情 #{{ selected.id }}</h4>
      <p style="margin-top: 8px;">{{ selected.message || '无补充说明' }}</p>
      <label style="margin-top: 12px;">
        跟进备注
        <textarea v-model="note" rows="4" />
      </label>
      <div class="actions">
        <button @click="saveNote">保存备注</button>
      </div>
      <p class="error" v-if="error">{{ error }}</p>
    </div>
  </AdminLayout>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import AdminLayout from '../components/AdminLayout.vue';
import { api } from '../services/api';

const list = ref([]);
const selected = ref(null);
const note = ref('');
const error = ref('');

async function load() {
  const data = await api.adminInquiries('page=1&pageSize=200');
  list.value = data.list || [];
  if (!selected.value && list.value.length) {
    selected.value = list.value[0];
    note.value = selected.value.admin_note || '';
  }
}

async function setStatus(item, status) {
  await api.updateInquiry(item.id, { status, admin_note: item.admin_note || '' });
  await load();
}

function selectItem(item) {
  selected.value = item;
  note.value = item.admin_note || '';
}

async function saveNote() {
  if (!selected.value) return;
  error.value = '';
  try {
    await api.updateInquiry(selected.value.id, { status: selected.value.status, admin_note: note.value });
    await load();
  } catch (err) {
    error.value = err.message || '保存失败';
  }
}

onMounted(load);
</script>

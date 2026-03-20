<template>
  <AdminLayout>
    <h3>{{ isEdit ? '编辑文章' : '新建文章' }}</h3>
    <div class="grid admin-edit-grid">
      <div class="card">
        <form @submit.prevent="save">
          <label>标题<input v-model="form.title" required /></label>
          <label>Slug<input v-model="form.slug" /></label>
          <label>摘要<textarea v-model="form.summary" /></label>
          <label>摘要短文<input v-model="form.excerpt" /></label>
          <label>标签<input v-model="form.tags" /></label>
          <label>
            状态
            <select v-model="form.status"><option value="draft">draft</option><option value="published">published</option></select>
          </label>
          <label>发布时间<input v-model="form.published_at" placeholder="2026-03-20 12:00:00" /></label>
          <label>
            封面媒体
            <select v-model.number="form.cover_media_id">
              <option :value="null">无</option>
              <option v-for="m in imageMedia" :key="m.id" :value="m.id">{{ m.id }} - {{ m.origin_filename }}</option>
            </select>
          </label>
          <button type="submit">保存</button>
          <p class="error" v-if="error">{{ error }}</p>
        </form>
      </div>

      <div class="card">
        <h4>富文本</h4>
        <RichTextEditor v-model="form.content_html" />
        <div class="actions" style="margin-top: 8px;">
          <button type="button" class="ghost" @click="insertImage">插入图片</button>
          <button type="button" class="ghost" @click="insertVideo">插入视频</button>
          <input type="file" accept="image/*,video/*" @change="uploadAndInsert" />
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AdminLayout from '../components/AdminLayout.vue';
import RichTextEditor from '../components/RichTextEditor.vue';
import { api, uploadToQiniu } from '../services/api';

const route = useRoute();
const router = useRouter();
const isEdit = computed(() => Boolean(route.params.id));
const error = ref('');
const media = ref([]);

const form = reactive({
  title: '',
  slug: '',
  summary: '',
  excerpt: '',
  content_html: '<p></p>',
  cover_media_id: null,
  cover_url: '',
  tags: '',
  status: 'draft',
  published_at: ''
});

const imageMedia = computed(() => media.value.filter((m) => m.type === 'image'));
const videoMedia = computed(() => media.value.filter((m) => m.type === 'video'));

async function loadMedia() {
  const data = await api.adminMedia('page=1&pageSize=200');
  media.value = data.list || [];
}

async function loadDetail() {
  if (!isEdit.value) return;
  const data = await api.adminPost(route.params.id);
  Object.assign(form, {
    title: data.title || '',
    slug: data.slug || '',
    summary: data.summary || '',
    excerpt: data.excerpt || '',
    content_html: data.content_html || '<p></p>',
    cover_media_id: data.cover_media_id || null,
    cover_url: data.cover_url || '',
    tags: data.tags || '',
    status: data.status || 'draft',
    published_at: data.published_at || ''
  });
}

function insertImage() {
  if (!imageMedia.value.length) return;
  const m = imageMedia.value[0];
  form.content_html += `<p><img src="${m.url}" alt="" /></p>`;
}

function insertVideo() {
  if (!videoMedia.value.length) return;
  const m = videoMedia.value[0];
  form.content_html += `<p><video src="${m.url}" controls></video></p>`;
}

async function uploadAndInsert(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const uploaded = await uploadToQiniu(file);
  await loadMedia();
  if (uploaded.type === 'image') {
    form.content_html += `<p><img src="${uploaded.url}" alt="" /></p>`;
  } else {
    form.content_html += `<p><video src="${uploaded.url}" controls></video></p>`;
  }
}

async function save() {
  error.value = '';
  try {
    const payload = { ...form };
    if (isEdit.value) {
      await api.updatePost(route.params.id, payload);
    } else {
      await api.createPost(payload);
    }
    router.push('/admin/posts');
  } catch (err) {
    error.value = err.message || '保存失败';
  }
}

onMounted(async () => {
  await Promise.all([loadMedia(), loadDetail()]);
});
</script>

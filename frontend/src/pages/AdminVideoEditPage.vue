<template>
  <AdminLayout>
    <h3>{{ isEdit ? '编辑视频' : '新建视频' }}</h3>
    <div class="grid admin-edit-grid">
      <div class="card">
        <form @submit.prevent="save">
          <label>标题<input v-model="form.title" required /></label>
          <label>Slug<input v-model="form.slug" /></label>
          <label>简介<textarea v-model="form.description" /></label>
          <label>标签<input v-model="form.tags" /></label>
          <label>
            状态
            <select v-model="form.status"><option value="draft">draft</option><option value="published">published</option></select>
          </label>
          <label>发布时间<input v-model="form.published_at" placeholder="2026-03-20 12:00:00" /></label>

          <label>
            主视频媒体
            <select v-model.number="form.video_media_id">
              <option :value="null">无</option>
              <option v-for="m in videoMedia" :key="m.id" :value="m.id">{{ m.id }} - {{ m.origin_filename }}</option>
            </select>
          </label>

          <label>
            封面媒体
            <select v-model.number="form.cover_media_id">
              <option :value="null">无</option>
              <option v-for="m in imageMedia" :key="m.id" :value="m.id">{{ m.id }} - {{ m.origin_filename }}</option>
            </select>
          </label>

          <label>兼容 video_url<input v-model="form.video_url" placeholder="可空，推荐使用视频媒体" /></label>
          <label>兼容 cover_url<input v-model="form.cover_url" /></label>

          <label>
            上传新视频
            <input type="file" accept="video/*" @change="uploadVideo" />
          </label>
          <label>
            上传新封面
            <input type="file" accept="image/*" @change="uploadCover" />
          </label>

          <button type="submit">保存</button>
          <p class="error" v-if="error">{{ error }}</p>
        </form>
      </div>

      <div class="card">
        <h4>图文介绍</h4>
        <RichTextEditor v-model="form.content_html" />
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
  description: '',
  content_html: '<p></p>',
  video_media_id: null,
  cover_media_id: null,
  video_url: '',
  cover_url: '',
  duration: 0,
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
  const data = await api.adminVideo(route.params.id);
  Object.assign(form, {
    title: data.title || '',
    slug: data.slug || '',
    description: data.description || '',
    content_html: data.content_html || '<p></p>',
    video_media_id: data.video_media_id || null,
    cover_media_id: data.cover_media_id || null,
    video_url: data.video_url || '',
    cover_url: data.cover_url || '',
    duration: data.duration || 0,
    tags: data.tags || '',
    status: data.status || 'draft',
    published_at: data.published_at || ''
  });
}

async function uploadVideo(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const uploaded = await uploadToQiniu(file, 'video');
  await loadMedia();
  form.video_media_id = uploaded.id;
  form.video_url = uploaded.url;
}

async function uploadCover(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const uploaded = await uploadToQiniu(file, 'image');
  await loadMedia();
  form.cover_media_id = uploaded.id;
  form.cover_url = uploaded.url;
}

async function save() {
  error.value = '';
  try {
    const payload = { ...form };
    if (isEdit.value) {
      await api.updateVideo(route.params.id, payload);
    } else {
      await api.createVideo(payload);
    }
    router.push('/admin/videos');
  } catch (err) {
    error.value = err.message || '保存失败';
  }
}

onMounted(async () => {
  await Promise.all([loadMedia(), loadDetail()]);
});
</script>

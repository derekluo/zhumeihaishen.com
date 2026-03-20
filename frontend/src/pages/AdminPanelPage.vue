<template>
  <section>
    <div class="row-between">
      <h2>内容管理后台</h2>
      <button class="ghost" @click="logout">退出</button>
    </div>

    <div class="tabs">
      <button :class="{ active: tab === 'videos' }" @click="tab = 'videos'">视频</button>
      <button :class="{ active: tab === 'posts' }" @click="tab = 'posts'">文章</button>
    </div>

    <div v-if="tab === 'videos'" class="grid">
      <div class="card">
        <h3>视频列表</h3>
        <table>
          <thead><tr><th>ID</th><th>标题</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>
            <tr v-for="v in videos" :key="v.id">
              <td>{{ v.id }}</td>
              <td>{{ v.title }}</td>
              <td>{{ v.status }}</td>
              <td>
                <button class="ghost" @click="editVideo(v.id)">编辑</button>
                <button class="danger" @click="removeVideo(v.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <AdminEditor title="视频编辑" @submit="saveVideo" @reset="resetVideo">
        <label>标题<input v-model="videoForm.title" required /></label>
        <label>Slug<input v-model="videoForm.slug" /></label>
        <label>简介<textarea v-model="videoForm.description" /></label>
        <label>Video URL<input v-model="videoForm.video_url" required /></label>
        <label>Cover URL<input v-model="videoForm.cover_url" /></label>
        <label>
          上传视频
          <input type="file" accept="video/*" @change="uploadFile($event, 'video', 'video_url')" />
        </label>
        <label>
          上传封面
          <input type="file" accept="image/*" @change="uploadFile($event, 'cover', 'cover_url')" />
        </label>
        <label>标签<input v-model="videoForm.tags" /></label>
        <label>
          状态
          <select v-model="videoForm.status"><option value="draft">draft</option><option value="published">published</option></select>
        </label>
        <label>发布时间<input v-model="videoForm.published_at" placeholder="2026-03-20 12:00:00" /></label>
      </AdminEditor>
    </div>

    <div v-if="tab === 'posts'" class="grid">
      <div class="card">
        <h3>文章列表</h3>
        <table>
          <thead><tr><th>ID</th><th>标题</th><th>状态</th><th>操作</th></tr></thead>
          <tbody>
            <tr v-for="p in posts" :key="p.id">
              <td>{{ p.id }}</td>
              <td>{{ p.title }}</td>
              <td>{{ p.status }}</td>
              <td>
                <button class="ghost" @click="editPost(p.id)">编辑</button>
                <button class="danger" @click="removePost(p.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <AdminEditor title="文章编辑" @submit="savePost" @reset="resetPost">
        <label>标题<input v-model="postForm.title" required /></label>
        <label>Slug<input v-model="postForm.slug" /></label>
        <label>摘要<textarea v-model="postForm.summary" /></label>
        <label>封面 URL<input v-model="postForm.cover_url" /></label>
        <label>
          上传封面
          <input type="file" accept="image/*" @change="uploadFile($event, 'post', 'post_cover')" />
        </label>
        <label>Markdown<textarea v-model="postForm.content_markdown" rows="10" required /></label>
        <label>标签<input v-model="postForm.tags" /></label>
        <label>
          状态
          <select v-model="postForm.status"><option value="draft">draft</option><option value="published">published</option></select>
        </label>
        <label>发布时间<input v-model="postForm.published_at" placeholder="2026-03-20 12:00:00" /></label>
      </AdminEditor>
    </div>

    <p class="error" v-if="error">{{ error }}</p>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import AdminEditor from '../components/AdminEditor.vue';
import { api, uploadToQiniu } from '../services/api';
import { clearToken } from '../services/auth';

const router = useRouter();
const tab = ref('videos');
const error = ref('');

const videos = ref([]);
const posts = ref([]);

const videoForm = reactive({ id: null, title: '', slug: '', description: '', video_url: '', cover_url: '', tags: '', status: 'draft', published_at: '' });
const postForm = reactive({ id: null, title: '', slug: '', summary: '', content_markdown: '', cover_url: '', tags: '', status: 'draft', published_at: '' });

function resetVideo() {
  Object.assign(videoForm, { id: null, title: '', slug: '', description: '', video_url: '', cover_url: '', tags: '', status: 'draft', published_at: '' });
}

function resetPost() {
  Object.assign(postForm, { id: null, title: '', slug: '', summary: '', content_markdown: '', cover_url: '', tags: '', status: 'draft', published_at: '' });
}

async function loadVideos() {
  const data = await api.adminVideos('page=1&pageSize=50');
  videos.value = data.list || [];
}

async function loadPosts() {
  const data = await api.adminPosts('page=1&pageSize=50');
  posts.value = data.list || [];
}

async function editVideo(id) {
  const data = await api.adminVideo(id);
  Object.assign(videoForm, { ...data, published_at: data.published_at || '' });
}

async function editPost(id) {
  const data = await api.adminPost(id);
  Object.assign(postForm, { ...data, published_at: data.published_at || '' });
}

async function saveVideo() {
  error.value = '';
  try {
    const payload = { ...videoForm };
    if (payload.id) {
      await api.updateVideo(payload.id, payload);
    } else {
      await api.createVideo(payload);
    }
    resetVideo();
    await loadVideos();
  } catch (err) {
    error.value = err.message || '保存视频失败';
  }
}

async function savePost() {
  error.value = '';
  try {
    const payload = { ...postForm };
    if (payload.id) {
      await api.updatePost(payload.id, payload);
    } else {
      await api.createPost(payload);
    }
    resetPost();
    await loadPosts();
  } catch (err) {
    error.value = err.message || '保存文章失败';
  }
}

async function removeVideo(id) {
  await api.deleteVideo(id);
  await loadVideos();
}

async function removePost(id) {
  await api.deletePost(id);
  await loadPosts();
}

async function uploadFile(event, scene, field) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const url = await uploadToQiniu(file, scene);
    if (field === 'video_url') videoForm.video_url = url;
    if (field === 'cover_url') videoForm.cover_url = url;
    if (field === 'post_cover') postForm.cover_url = url;
  } catch (err) {
    error.value = err.message || '上传失败';
  }
}

async function logout() {
  try {
    await api.logout();
  } catch (_err) {
    // ignore
  }
  clearToken();
  router.push('/admin/login');
}

onMounted(async () => {
  try {
    await Promise.all([loadVideos(), loadPosts()]);
  } catch (err) {
    if (err?.status === 401) {
      clearToken();
      router.push('/admin/login');
      return;
    }
    error.value = err.message || '加载失败';
  }
});
</script>

<template>
  <AdminLayout>
    <h3>{{ isEdit ? '编辑产品' : '新建产品' }}</h3>
    <div class="grid admin-edit-grid">
      <div class="card">
        <form @submit.prevent="save">
          <label>标题<input v-model="form.title" required /></label>
          <label>Slug<input v-model="form.slug" /></label>
          <label>副标题<input v-model="form.subtitle" /></label>
          <label>摘要<textarea v-model="form.summary" rows="3" /></label>
          <label>产地<input v-model="form.origin" /></label>
          <label>工艺<input v-model="form.process" /></label>
          <label>质检标准<input v-model="form.quality_spec" /></label>
          <label>食用建议<textarea v-model="form.cooking_tips" rows="3" /></label>
          <label>FAQ HTML<textarea v-model="form.faq_html" rows="4" /></label>
          <label>封面 URL<input v-model="form.cover_url" /></label>
          <label>
            封面媒体
            <select v-model.number="form.cover_media_id">
              <option :value="null">无</option>
              <option v-for="m in imageMedia" :key="m.id" :value="m.id">{{ m.id }} - {{ m.origin_filename }}</option>
            </select>
          </label>
          <label>图集 JSON<textarea v-model="form.gallery_json" rows="3" placeholder='["https://.../1.jpg","https://.../2.jpg"]' /></label>
          <label>标签<input v-model="form.tags" /></label>
          <label>排序<input type="number" v-model.number="form.sort_order" min="0" /></label>
          <label><input type="checkbox" v-model="featuredChecked" /> 设为精选</label>
          <label>
            状态
            <select v-model="form.status"><option value="draft">draft</option><option value="published">published</option></select>
          </label>
          <label>发布时间<input v-model="form.published_at" placeholder="2026-03-20 12:00:00" /></label>
          <button type="submit">保存</button>
          <p class="error" v-if="error">{{ error }}</p>
        </form>
      </div>

      <div class="card">
        <h4>产品详情富文本</h4>
        <RichTextEditor v-model="form.content_html" />

        <div class="row-between" style="margin-top: 14px;">
          <h4>规格管理</h4>
          <button type="button" class="ghost" @click="addVariant">新增规格</button>
        </div>
        <div v-for="(variant, index) in form.variants" :key="index" class="card" style="margin-top: 8px; padding: 12px;">
          <label>规格名称<input v-model="variant.name" /></label>
          <div class="grid">
            <label>克重/头数<input v-model="variant.weight_desc" /></label>
            <label>数量<input type="number" v-model.number="variant.unit_count" min="0" /></label>
            <label>价格标签<input v-model="variant.price_label" /></label>
            <label>库存标签<input v-model="variant.stock_label" /></label>
          </div>
          <div class="grid">
            <label>排序<input type="number" v-model.number="variant.sort_order" min="0" /></label>
            <label>
              状态
              <select v-model="variant.status"><option value="active">active</option><option value="inactive">inactive</option></select>
            </label>
          </div>
          <button type="button" class="danger" @click="removeVariant(index)">删除规格</button>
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
import { api } from '../services/api';

const route = useRoute();
const router = useRouter();
const isEdit = computed(() => Boolean(route.params.id));
const error = ref('');
const media = ref([]);

const form = reactive({
  title: '',
  slug: '',
  subtitle: '',
  summary: '',
  content_html: '<p></p>',
  origin: '',
  process: '',
  quality_spec: '',
  cooking_tips: '',
  faq_html: '<p></p>',
  cover_url: '',
  cover_media_id: null,
  gallery_json: '',
  tags: '',
  featured: 0,
  sort_order: 0,
  status: 'draft',
  published_at: '',
  variants: []
});

const featuredChecked = computed({
  get: () => Boolean(form.featured),
  set: (value) => {
    form.featured = value ? 1 : 0;
  }
});

const imageMedia = computed(() => media.value.filter((m) => m.type === 'image'));

function addVariant() {
  form.variants.push({
    name: '',
    weight_desc: '',
    unit_count: 0,
    price_label: '',
    stock_label: '',
    sort_order: form.variants.length,
    status: 'active'
  });
}

function removeVariant(index) {
  form.variants.splice(index, 1);
}

async function loadMedia() {
  const data = await api.adminMedia('page=1&pageSize=300');
  media.value = data.list || [];
}

async function loadDetail() {
  if (!isEdit.value) return;
  const data = await api.adminProduct(route.params.id);
  Object.assign(form, {
    ...data,
    content_html: data.content_html || '<p></p>',
    faq_html: data.faq_html || '<p></p>',
    gallery_json: data.gallery_json || '',
    variants: (data.variants || []).map((v) => ({ ...v }))
  });
}

async function save() {
  error.value = '';
  const payload = {
    ...form,
    variants: form.variants
      .filter((variant) => variant.name?.trim())
      .map((variant) => ({
        ...variant,
        unit_count: Number(variant.unit_count || 0),
        sort_order: Number(variant.sort_order || 0)
      }))
  };
  try {
    if (isEdit.value) {
      await api.updateProduct(route.params.id, payload);
    } else {
      await api.createProduct(payload);
    }
    router.push('/admin/products');
  } catch (err) {
    error.value = err.message || '保存失败';
  }
}

onMounted(async () => {
  await Promise.all([loadMedia(), loadDetail()]);
});
</script>

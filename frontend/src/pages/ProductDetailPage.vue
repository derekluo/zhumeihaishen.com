<template>
  <section v-if="item" class="detail-page">
    <div class="detail-top">
      <div class="surface-card">
        <span class="hero-kicker">产品详情</span>
        <h2 class="section-title">{{ item.title }}</h2>
        <p style="margin-top: 8px;">{{ item.subtitle || item.summary }}</p>
        <div class="tag-row">
          <span v-if="item.origin">产地：{{ item.origin }}</span>
          <span v-if="item.process">工艺：{{ item.process }}</span>
          <span v-if="item.quality_spec">质控：{{ item.quality_spec }}</span>
        </div>
        <div class="hero-actions">
          <RouterLink class="btn btn-secondary" to="/contact">企业团购</RouterLink>
        </div>
      </div>
      <div class="cover-frame">
        <img v-if="item.cover_url" :src="item.cover_url" :alt="item.title" />
      </div>
    </div>

    <article class="surface-card" v-if="item.content_html" v-html="item.content_html"></article>

    <div class="surface-card">
      <h3>规格与报价说明</h3>
      <table style="margin-top: 12px;" v-if="item.variants?.length">
        <thead>
          <tr><th>规格</th><th>克重/头数</th><th>数量</th><th>参考价格</th><th>库存</th></tr>
        </thead>
        <tbody>
          <tr v-for="variant in item.variants" :key="variant.id">
            <td>{{ variant.name }}</td>
            <td>{{ variant.weight_desc || '-' }}</td>
            <td>{{ variant.unit_count || '-' }}</td>
            <td>{{ variant.price_label || '请询价' }}</td>
            <td>{{ variant.stock_label || '-' }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else style="margin-top: 8px;">暂无规格，欢迎联系顾问获取定制方案。</p>
    </div>

    <div class="surface-card" v-if="item.cooking_tips || item.faq_html">
      <h3>食用建议与常见问题</h3>
      <p v-if="item.cooking_tips" style="margin-top: 10px;">{{ item.cooking_tips }}</p>
      <article v-if="item.faq_html" style="margin-top: 12px;" v-html="item.faq_html"></article>
    </div>

    <div class="surface-card">
      <h3>在线询价</h3>
      <form @submit.prevent="submitInquiry" style="margin-top: 10px;">
        <div class="grid">
          <label>姓名<input v-model="form.customer_name" required /></label>
          <label>手机号<input v-model="form.phone" required /></label>
          <label>微信号<input v-model="form.wechat" /></label>
          <label>公司/渠道<input v-model="form.company" /></label>
          <label>
            规格
            <select v-model.number="form.variant_id">
              <option :value="null">未选择</option>
              <option v-for="v in item.variants || []" :key="v.id" :value="v.id">{{ v.name }}</option>
            </select>
          </label>
          <label>预计数量<input v-model="form.quantity_note" placeholder="例如：中秋礼盒 300 份" /></label>
        </div>
        <label>需求说明<textarea v-model="form.message" rows="4" /></label>
        <div class="actions">
          <button type="submit">提交询价</button>
        </div>
        <p class="error" v-if="error">{{ error }}</p>
        <p v-if="success" style="margin-top: 8px;">{{ success }}</p>
      </form>
    </div>
  </section>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { api } from '../services/api';

const route = useRoute();
const item = ref(null);
const error = ref('');
const success = ref('');

const form = reactive({
  customer_name: '',
  phone: '',
  wechat: '',
  company: '',
  variant_id: null,
  quantity_note: '',
  message: ''
});

async function submitInquiry() {
  error.value = '';
  success.value = '';
  try {
    await api.createInquiry({
      ...form,
      product_id: item.value.id
    });
    success.value = '提交成功，顾问会尽快联系您。';
    Object.assign(form, {
      customer_name: '',
      phone: '',
      wechat: '',
      company: '',
      variant_id: null,
      quantity_note: '',
      message: ''
    });
  } catch (err) {
    error.value = err.message || '提交失败';
  }
}

onMounted(async () => {
  item.value = await api.publicProductDetail(route.params.slug);
});
</script>

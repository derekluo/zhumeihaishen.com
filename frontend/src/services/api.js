import { clearToken, getToken } from './auth';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.headers || {})
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload.code !== 0) {
    const error = new Error(payload.message || 'Request failed');
    error.status = res.status;
    if (res.status === 401) {
      clearToken();
    }
    throw error;
  }

  return payload.data;
}

export const api = {
  login: (username, password) => request('/api/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  logout: () => request('/api/admin/logout', { method: 'POST' }),
  me: () => request('/api/admin/me'),

  publicVideos: () => request('/api/videos'),
  publicVideoDetail: (slug) => request(`/api/videos/${slug}`),
  publicPosts: () => request('/api/posts'),
  publicPostDetail: (slug) => request(`/api/posts/${slug}`),
  publicProducts: () => request('/api/products'),
  publicProductDetail: (slug) => request(`/api/products/${slug}`),
  createInquiry: (data) => request('/api/inquiries', { method: 'POST', body: JSON.stringify(data) }),

  adminVideos: (params = '') => request(`/api/admin/videos${params ? `?${params}` : ''}`),
  adminVideo: (id) => request(`/api/admin/videos/${id}`),
  createVideo: (data) => request('/api/admin/videos', { method: 'POST', body: JSON.stringify(data) }),
  updateVideo: (id, data) => request(`/api/admin/videos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteVideo: (id) => request(`/api/admin/videos/${id}`, { method: 'DELETE' }),

  adminPosts: (params = '') => request(`/api/admin/posts${params ? `?${params}` : ''}`),
  adminPost: (id) => request(`/api/admin/posts/${id}`),
  createPost: (data) => request('/api/admin/posts', { method: 'POST', body: JSON.stringify(data) }),
  updatePost: (id, data) => request(`/api/admin/posts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePost: (id) => request(`/api/admin/posts/${id}`, { method: 'DELETE' }),

  adminProducts: (params = '') => request(`/api/admin/products${params ? `?${params}` : ''}`),
  adminProduct: (id) => request(`/api/admin/products/${id}`),
  createProduct: (data) => request('/api/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) => request(`/api/admin/products/${id}`, { method: 'DELETE' }),

  adminInquiries: (params = '') => request(`/api/admin/inquiries${params ? `?${params}` : ''}`),
  adminInquiry: (id) => request(`/api/admin/inquiries/${id}`),
  updateInquiry: (id, data) => request(`/api/admin/inquiries/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  adminMedia: (params = '') => request(`/api/admin/media${params ? `?${params}` : ''}`),
  createMedia: (data) => request('/api/admin/media', { method: 'POST', body: JSON.stringify(data) }),
  deleteMedia: (id) => request(`/api/admin/media/${id}`, { method: 'DELETE' }),

  uploadToken: (scene, type, ext) => request(`/api/upload-token?scene=${scene}&type=${type}&ext=${ext}`)
};

function getMediaTypeByFile(file) {
  if ((file.type || '').startsWith('video/')) return 'video';
  return 'image';
}

export async function uploadToQiniu(file, forcedType = null) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const type = forcedType || getMediaTypeByFile(file);
  const tokenData = await api.uploadToken('media', type, ext);

  const form = new FormData();
  form.append('token', tokenData.uploadToken);
  form.append('key', tokenData.key);
  form.append('file', file);

  const uploadRes = await fetch(tokenData.uploadUrl, { method: 'POST', body: form });
  if (!uploadRes.ok) {
    throw new Error('Upload to Qiniu failed');
  }

  const metadata = await api.createMedia({
    type,
    origin_filename: file.name,
    mime: file.type || null,
    size: file.size || 0,
    key: tokenData.key,
    url: tokenData.fileUrl,
    status: 'active'
  });

  return metadata;
}

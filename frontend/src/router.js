import { createRouter, createWebHashHistory } from 'vue-router';
import HomePage from './pages/HomePage.vue';
import ProductsPage from './pages/ProductsPage.vue';
import ProductDetailPage from './pages/ProductDetailPage.vue';
import VideosPage from './pages/VideosPage.vue';
import VideoDetailPage from './pages/VideoDetailPage.vue';
import PostsPage from './pages/PostsPage.vue';
import PostDetailPage from './pages/PostDetailPage.vue';
import ContactPage from './pages/ContactPage.vue';
import AdminLoginPage from './pages/AdminLoginPage.vue';
import AdminPostsListPage from './pages/AdminPostsListPage.vue';
import AdminPostEditPage from './pages/AdminPostEditPage.vue';
import AdminVideosListPage from './pages/AdminVideosListPage.vue';
import AdminVideoEditPage from './pages/AdminVideoEditPage.vue';
import AdminProductsListPage from './pages/AdminProductsListPage.vue';
import AdminProductEditPage from './pages/AdminProductEditPage.vue';
import AdminInquiriesPage from './pages/AdminInquiriesPage.vue';
import AdminMediaPage from './pages/AdminMediaPage.vue';
import { hasValidToken } from './services/auth';

const routes = [
  { path: '/', component: HomePage },
  { path: '/products', component: ProductsPage },
  { path: '/products/:slug', component: ProductDetailPage },
  { path: '/videos', component: VideosPage },
  { path: '/videos/:slug', component: VideoDetailPage },
  { path: '/posts', component: PostsPage },
  { path: '/posts/:slug', component: PostDetailPage },
  { path: '/contact', component: ContactPage },

  { path: '/admin/login', component: AdminLoginPage, meta: { admin: true } },
  { path: '/admin', redirect: '/admin/products', meta: { requiresAuth: true, admin: true } },
  { path: '/admin/products', component: AdminProductsListPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/products/new', component: AdminProductEditPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/products/:id/edit', component: AdminProductEditPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/inquiries', component: AdminInquiriesPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/posts', component: AdminPostsListPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/posts/new', component: AdminPostEditPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/posts/:id/edit', component: AdminPostEditPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/videos', component: AdminVideosListPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/videos/new', component: AdminVideoEditPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/videos/:id/edit', component: AdminVideoEditPage, meta: { requiresAuth: true, admin: true } },
  { path: '/admin/media', component: AdminMediaPage, meta: { requiresAuth: true, admin: true } }
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes
});

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !hasValidToken()) {
    return '/admin/login';
  }
  return true;
});

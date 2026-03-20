import { createRouter, createWebHashHistory } from 'vue-router';
import HomePage from './pages/HomePage.vue';
import VideosPage from './pages/VideosPage.vue';
import VideoDetailPage from './pages/VideoDetailPage.vue';
import PostsPage from './pages/PostsPage.vue';
import PostDetailPage from './pages/PostDetailPage.vue';
import AdminLoginPage from './pages/AdminLoginPage.vue';
import AdminPostsListPage from './pages/AdminPostsListPage.vue';
import AdminPostEditPage from './pages/AdminPostEditPage.vue';
import AdminVideosListPage from './pages/AdminVideosListPage.vue';
import AdminVideoEditPage from './pages/AdminVideoEditPage.vue';
import AdminMediaPage from './pages/AdminMediaPage.vue';
import { hasValidToken } from './services/auth';

const routes = [
  { path: '/', component: HomePage },
  { path: '/videos', component: VideosPage },
  { path: '/videos/:slug', component: VideoDetailPage },
  { path: '/posts', component: PostsPage },
  { path: '/posts/:slug', component: PostDetailPage },

  { path: '/admin/login', component: AdminLoginPage },
  { path: '/admin', redirect: '/admin/posts', meta: { requiresAuth: true } },
  { path: '/admin/posts', component: AdminPostsListPage, meta: { requiresAuth: true } },
  { path: '/admin/posts/new', component: AdminPostEditPage, meta: { requiresAuth: true } },
  { path: '/admin/posts/:id/edit', component: AdminPostEditPage, meta: { requiresAuth: true } },
  { path: '/admin/videos', component: AdminVideosListPage, meta: { requiresAuth: true } },
  { path: '/admin/videos/new', component: AdminVideoEditPage, meta: { requiresAuth: true } },
  { path: '/admin/videos/:id/edit', component: AdminVideoEditPage, meta: { requiresAuth: true } },
  { path: '/admin/media', component: AdminMediaPage, meta: { requiresAuth: true } }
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

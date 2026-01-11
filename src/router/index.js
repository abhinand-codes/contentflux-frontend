import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import Login from '../views/Login.vue';
import UserFeed from '../views/UserFeed.vue';
import SeenBlogs from '../views/SeenBlogs.vue';
import BlogDetail from '../views/BlogDetail.vue';
import AdminLayout from '../components/AdminLayout.vue';
import Dashboard from '../views/admin/Dashboard.vue';
import BlogsList from '../views/admin/BlogsList.vue';
import BlogCreate from '../views/admin/BlogCreate.vue';
import BlogEdit from '../views/admin/BlogEdit.vue';
import { requiresRole } from './guards';

const routes = [
  {
    path: '/',
    component: Login,
    meta: { public: true }
  },
  {
    path: '/',
    component: () => import('../components/UserLayout.vue'),
    beforeEnter: requiresRole(['user']),
    children: [
      {
        path: 'feed',
        component: UserFeed
      },
      {
        path: 'seen-blogs',
        component: SeenBlogs
      },
      {
        path: 'blogs/:id',
        component: BlogDetail
      }
    ]
  },
  {
    path: '/admin',
    component: AdminLayout,
    beforeEnter: requiresRole(['admin']),
    children: [
      {
        path: 'dashboard',
        component: Dashboard,
      },
      {
        path: 'blogs',
        component: BlogsList,
      },
      {
        path: 'blogs/create',
        component: BlogCreate,
      },
      {
        path: 'blogs/edit/:id',
        component: BlogEdit,
      },
      {
        path: '',
        redirect: '/admin/dashboard',
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  // Restore user from localStorage if token exists but user is null
  if (authStore.token && !authStore.user) {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        authStore.user = JSON.parse(storedUser);
      } catch (err) {
        console.error('Error parsing stored user:', err);
        authStore.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }

  // Prevent authenticated users from accessing login
  if (to.meta.public && authStore.token && authStore.user) {
    if (authStore.user.role?.name === 'admin') {
      next({ path: '/admin/dashboard' });
    } else {
      next({ path: '/feed' });
    }
    return;
  }

  // Allow public routes
  if (to.meta.public) {
    next();
    return;
  }

  // Check authentication
  if (!authStore.token || !authStore.user) {
    next({ path: '/' });
    return;
  }

  // Enforce role-based access
  const userRole = authStore.user.role?.name;
  if (to.path.startsWith('/admin') && userRole !== 'admin') {
    next({ path: '/feed' });
    return;
  }
  if ((to.path.startsWith('/feed') || to.path.startsWith('/blogs') || to.path.startsWith('/seen-blogs')) && userRole !== 'user') {
    next({ path: '/admin/dashboard' });
    return;
  }

  next();
});

export default router;

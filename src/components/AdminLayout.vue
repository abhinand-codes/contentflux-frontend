<script setup>
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import ConfirmModal from './ConfirmModal.vue';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const confirmModal = ref(null);

const logout = async () => {
  const confirmed = await confirmModal.value.open({
    title: 'Log out?',
    message: 'Are you sure you want to sign out of your admin session?',
    confirmText: 'Log out',
    type: 'danger'
  });

  if (confirmed) {
    await authStore.logout();
    router.push('/');
  }
};

const isActive = (path) => route.path === path;
</script>

<template>
  <div class="admin-layout">
    <ConfirmModal ref="confirmModal" />
    
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <h2>AdminPanel</h2>
      </div>
      
      <nav class="sidebar-nav">
        <router-link 
          to="/admin/dashboard" 
          class="nav-item"
          :class="{ 'active': isActive('/admin/dashboard') }"
        >
          <span class="icon">📊</span> Dashboard
        </router-link>
        
        <router-link 
          to="/admin/blogs" 
          class="nav-item"
          :class="{ 'active': isActive('/admin/blogs') }"
        >
          <span class="icon">📝</span> Manage Blogs
        </router-link>
      </nav>
      
      <div class="sidebar-footer">
        <button @click="logout" class="logout-btn">
          <span class="icon">🚪</span> Logout
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f3f4f6;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #1f2937;
}

.sidebar {
  width: 260px;
  background-color: #ffffff;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-header {
  padding: 1.5rem;
  border-bottom: 1px solid #f3f4f6;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #4f46e5;
}

.sidebar-nav {
  padding: 1rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  text-decoration: none;
  color: #4b5563;
  border-radius: 0.5rem;
  transition: background-color 0.2s;
}

.nav-item:hover {
  background-color: #f9fafb;
}

.nav-item.active {
  background-color: #eef2ff;
  color: #4f46e5;
  font-weight: 500;
}

.icon {
  margin-right: 0.75rem;
}

.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid #f3f4f6;
}

.logout-btn {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0.75rem 1rem;
  background: none;
  border: none;
  color: #dc2626;
  cursor: pointer;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: background-color 0.2s;
}

.logout-btn:hover {
  background-color: #fef2f2;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
}
</style>

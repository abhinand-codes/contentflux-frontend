<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import ConfirmModal from './ConfirmModal.vue';

const router = useRouter();
const authStore = useAuthStore();
const user = authStore.user;
const confirmModal = ref(null);

const logout = async () => {
  const confirmed = await confirmModal.value.open({
    title: 'Sign Out',
    message: 'Are you sure you want to log out?',
    confirmText: 'Log Out',
    type: 'danger'
  });

  if (confirmed) {
    await authStore.logout();
    router.push('/');
  }
};

const getInitials = (name) => {
  return name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
};
</script>

<template>
  <div class="user-layout">
    <ConfirmModal ref="confirmModal" />
    
    <header class="navbar">
      <div class="container navbar-content">
        <div class="left-section">
          <div class="brand">
            <router-link to="/feed" class="brand-link">ContentFlux</router-link>
          </div>
          
          <nav class="nav-links">
            <router-link to="/feed" class="nav-item" active-class="active">Unseen</router-link>
            <router-link to="/seen-blogs" class="nav-item" active-class="active">History</router-link>
          </nav>
        </div>
        
        <div class="right-section">
          <div class="user-info" v-if="user">
            <div class="avatar">{{ getInitials(user.name) }}</div>
            <div class="user-details">
              <span class="user-name">{{ user.name }}</span>
              <span class="user-role">{{ user.email }}</span>
            </div>
          </div>
          
          <button @click="logout" class="logout-btn" title="Logout">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <main class="container main-content">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<style scoped>
.user-layout {
  min-height: 100vh;
  background-color: #f8fafc;
  font-family: 'Inter', sans-serif;
}

.navbar {
  background: white;
  border-bottom: 1px solid #e2e8f0;
  position: sticky;
  top: 0;
  z-index: 50;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.navbar-content {
  height: 4.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.left-section {
  display: flex;
  align-items: center;
  gap: 3rem;
}

.brand-link {
  font-size: 1.5rem;
  font-weight: 800;
  color: #4f46e5;
  text-decoration: none;
  letter-spacing: -0.025em;
  display: flex;
  align-items: center;
}

.nav-links {
  display: flex;
  gap: 2rem;
}

.nav-item {
  color: #64748b;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.2s;
  padding: 0.5rem 0;
  border-bottom: 2px solid transparent;
}

.nav-item:hover {
  color: #0f172a;
}

.nav-item.active {
  color: #4f46e5;
  border-bottom-color: #4f46e5;
}

.right-section {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-right: 1.5rem;
  border-right: 1px solid #e2e8f0;
}

.avatar {
  width: 2.25rem;
  height: 2.25rem;
  background: #e0e7ff;
  color: #4f46e5;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.875rem;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  color: #1f2937;
  font-size: 0.875rem;
  line-height: 1.2;
}

.user-role {
  font-size: 0.75rem;
  color: #6b7280;
}

.logout-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: #f1f5f9;
  color: #ef4444;
}

.main-content {
  padding-top: 3rem;
  padding-bottom: 4rem;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

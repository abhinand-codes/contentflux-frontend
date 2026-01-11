<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import api from '../api/http';

const router = useRouter();
const route = useRoute();

const blog = ref(null);
const loading = ref(true);
const markingViewed = ref(false);
const error = ref(null);

onMounted(async () => {
  try {
    loading.value = true;
    error.value = null;
    const res = await api.get(`/blogs/${route.params.id}`);
    blog.value = res.data?.data || res.data;
    
    // Mark as viewed after successful render
    await nextTick();
    await markAsViewed();
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load blog';
    console.error('Error loading blog:', err);
  } finally {
    loading.value = false;
  }
});

const markAsViewed = async () => {
  try {
    markingViewed.value = true;
    await api.post(`/blogs/${route.params.id}/view`);
  } catch (err) {
    console.error('Error marking blog as viewed:', err);
  } finally {
    markingViewed.value = false;
  }
};

const goBack = () => {
  router.push('/feed');
};
</script>

<template>
  <div class="article-container">
    <button @click="goBack" class="back-btn">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
      Back to Feed
    </button>
    
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading article...</p>
    </div>
    
    <div v-else-if="error" class="error-msg">{{ error }}</div>
    
    <article v-else-if="blog" class="blog-content">
      <header class="article-header">
        <h1 class="article-title">{{ blog.title }}</h1>
      </header>
      
      <div class="article-body">
        {{ blog.content }}
      </div>
    </article>
  </div>
</template>

<style scoped>
.article-container {
  max-width: 800px; /* Optimal reading width */
  margin: 0 auto;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: #64748b;
  font-weight: 500;
  cursor: pointer;
  margin-bottom: 2rem;
  padding: 0;
  font-size: 1rem;
  transition: color 0.2s;
}

.back-btn:hover {
  color: #0f172a;
}

.article-header {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #e2e8f0;
}

.article-title {
  font-size: 3rem;
  font-weight: 800;
  color: #1f2937;
  line-height: 1.1;
  letter-spacing: -0.025em;
  margin: 0;
}

.article-body {
  font-size: 1.25rem;
  line-height: 1.8;
  color: #374151;
  white-space: pre-wrap;
  font-family: 'Georgia', serif; /* Serif for better long-form reading */
}

/* Loading/Error States */
.loading-state, .error-msg {
  text-align: center;
  padding: 4rem 0;
}

.spinner {
  width: 2rem;
  height: 2rem;
  border: 2px solid #e5e7eb;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

.error-msg {
  color: #ef4444;
  font-weight: 500;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>

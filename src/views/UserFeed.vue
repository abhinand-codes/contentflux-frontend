<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api/http';

const router = useRouter();

const blogs = ref([]);
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  await fetchBlogs();
});

const fetchBlogs = async () => {
  try {
    loading.value = true;
    error.value = null;
    const res = await api.get('/user/unseen-blogs');
    blogs.value = Array.isArray(res.data) ? res.data : (res.data?.data || []);
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load blogs';
    console.error('Error fetching blogs:', err);
  } finally {
    loading.value = false;
  }
};

const viewBlog = (id) => {
  router.push(`/blogs/${id}`);
};
</script>

<template>
  <div class="feed-container">
    <div class="header-section">
      <h1 class="page-title">Unseen Blogs</h1>
      <p class="page-subtitle">Catch up on the latest posts you haven't read yet.</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading your feed...</p>
    </div>

    <div v-else-if="error" class="error-state">
      <div class="error-msg">{{ error }}</div>
      <button @click="fetchBlogs" class="retry-btn">Try Again</button>
    </div>

    <div v-else-if="blogs.length === 0" class="empty-state">
      <div class="empty-icon">🎉</div>
      <h3>All caught up!</h3>
      <p>You've read all available blogs. Check back later for more updates.</p>
      <router-link to="/seen-blogs" class="history-link">View Reading History</router-link>
    </div>

    <div v-else class="blog-grid">
      <article 
        v-for="blog in blogs" 
        :key="blog.id" 
        class="blog-card"
        @click="viewBlog(blog.id)"
      >
        <div class="card-content">
          <div class="status-indicator">New</div>
          <h2 class="blog-title">{{ blog.title }}</h2>
          <p class="blog-excerpt">
            {{ blog.content ? blog.content.substring(0, 150) + '...' : 'Click to read more...' }}
          </p>
          <div class="card-footer">
            <span class="read-more">Read Article →</span>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.feed-container {
  max-width: 1000px;
  margin: 0 auto;
}

.header-section {
  text-align: center;
  margin-bottom: 3rem;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: #1f2937;
  letter-spacing: -0.025em;
  margin: 0 0 0.5rem 0;
}

.page-subtitle {
  font-size: 1.125rem;
  color: #6b7280;
  margin: 0;
}

/* Grid Layout */
.blog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
}

.blog-card {
  background: white;
  border-radius: 1rem;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  position: relative;
}

.blog-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  border-color: #cbd5e1;
}

.card-content {
  padding: 1.5rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.status-indicator {
  display: inline-block;
  background-color: #e0e7ff;
  color: #4f46e5;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  margin-bottom: 1rem;
  align-self: flex-start;
}

.blog-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.75rem 0;
  line-height: 1.4;
}

.blog-excerpt {
  font-size: 1rem;
  color: #6b7280;
  margin: 0 0 1.5rem 0;
  line-height: 1.6;
  flex: 1;
}

.card-footer {
  margin-top: auto;
  border-top: 1px solid #f3f4f6;
  padding-top: 1rem;
}

.read-more {
  color: #4f46e5;
  font-weight: 600;
  font-size: 0.875rem;
  display: inline-flex;
  align-items: center;
  transition: color 0.2s;
}

.blog-card:hover .read-more {
  color: #4338ca;
  text-decoration: underline;
}

/* States */
.loading-state, .error-state, .empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.spinner {
  width: 2.5rem;
  height: 2.5rem;
  border: 3px solid #e5e7eb;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1.5rem;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.history-link {
  display: inline-block;
  margin-top: 1.5rem;
  color: #4f46e5;
  font-weight: 600;
  text-decoration: none;
}

.history-link:hover {
  text-decoration: underline;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>

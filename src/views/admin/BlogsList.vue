<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../api/http';
import { useNotificationStore } from '../../stores/notification';

const router = useRouter();
const notificationStore = useNotificationStore();

const blogs = ref([]);
const loading = ref(true);
const error = ref(null);
const deletingIds = ref(new Set());
const togglingIds = ref(new Set());

onMounted(async () => {
  await fetchBlogs();
});

const fetchBlogs = async () => {
  try {
    loading.value = true;
    error.value = null;
    const res = await api.get('/admin/blogs');
    blogs.value = Array.isArray(res.data) ? res.data : (res.data?.data || []);
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to load blogs';
    console.error('Error loading blogs:', err);
    notificationStore.add('Failed to load blogs', 'error');
  } finally {
    loading.value = false;
  }
};

const toggleStatus = async (blog) => {
  togglingIds.value.add(blog.id);
  const originalStatus = blog.status;
  const newStatus = blog.status === 'published' ? 'draft' : 'published';
  
  // Optimistically update UI
  blog.status = newStatus;
  
  try {
    await api.patch(`/admin/blogs/${blog.id}/status`, { status: newStatus });
    notificationStore.add(`Blog ${newStatus === 'published' ? 'published' : 'unpublished'} successfully`, 'success');
  } catch (err) {
    // Revert on error
    blog.status = originalStatus;
    const errorMsg = err.response?.data?.message || 'Failed to update status';
    console.error('Error updating status:', err);
    notificationStore.add(errorMsg, 'error');
  } finally {
    togglingIds.value.delete(blog.id);
  }
};

const deleteBlog = async (id) => {
  if (!confirm('Are you sure you want to delete this blog?\nThis action cannot be undone.')) {
    return;
  }
  
  deletingIds.value.add(id);
  try {
    await api.delete(`/admin/blogs/${id}`);
    blogs.value = blogs.value.filter(b => b.id !== id);
    notificationStore.add('Blog deleted successfully', 'success');
  } catch (err) {
    const errorMsg = err.response?.data?.message || 'Failed to delete blog';
    console.error('Error deleting blog:', err);
    notificationStore.add(errorMsg, 'error');
  } finally {
    deletingIds.value.delete(id);
  }
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Manage Blogs</h1>
      <button @click="router.push('/admin/blogs/create')" class="btn btn-primary">
        <span class="icon">+</span> Create Blog
      </button>
    </div>
    
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <span>Loading blogs...</span>
    </div>
    
    <div v-else-if="error" class="error-state">
      {{ error }}
      <button @click="fetchBlogs" class="retry-link">Retry</button>
    </div>
    
    <div v-else-if="blogs.length === 0" class="empty-state">
      <p>No blogs found.</p>
      <router-link to="/admin/blogs/create" class="create-link">Create your first blog</router-link>
    </div>
    
    <div v-else class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th class="col-title">Title</th>
            <th class="col-status">Status</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="blog in blogs" :key="blog.id">
            <td class="cell-title">{{ blog.title }}</td>
            <td class="cell-status">
              <span 
                class="status-badge" 
                :class="blog.status === 'published' ? 'status-published' : 'status-draft'"
              >
                {{ blog.status === 'published' ? 'Published' : 'Draft' }}
              </span>
            </td>
            <td class="cell-actions">
              <button 
                @click="toggleStatus(blog)"
                :disabled="togglingIds.has(blog.id)"
                class="action-btn btn-text"
              >
                {{ togglingIds.has(blog.id) ? '...' : (blog.status === 'published' ? 'Unpublish' : 'Publish') }}
              </button>
              
              <button 
                @click="router.push(`/admin/blogs/edit/${blog.id}`)"
                class="action-btn btn-edit"
              >
                Edit
              </button>
              
              <button 
                @click="deleteBlog(blog.id)"
                :disabled="deletingIds.has(blog.id)"
                class="action-btn btn-delete"
              >
                {{ deletingIds.has(blog.id) ? 'Deleting...' : 'Delete' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.625rem 1.25rem;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  border: none;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.btn-primary {
  background-color: #4f46e5;
  color: white;
}

.btn-primary:hover {
  background-color: #4338ca;
}

.icon {
  margin-right: 0.5rem;
  font-weight: bold;
}

/* Loading & Empty States */
.loading-state, .error-state, .empty-state {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 0.75rem;
  border: 1px dashed #e5e7eb;
}

.spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid #e5e7eb;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin { to { transform: rotate(360deg); } }

.loading-state { color: #6b7280; }

.error-state {
  color: #dc2626;
  background-color: #fef2f2;
  border-style: solid;
  border-color: #fee2e2;
}

.retry-link {
  background: none;
  border: none;
  text-decoration: underline;
  color: #991b1b;
  cursor: pointer;
  margin-left: 0.5rem;
}

.empty-state { color: #6b7280; }
.create-link { color: #4f46e5; font-weight: 500; text-decoration: none; }
.create-link:hover { text-decoration: underline; }

/* Table Styles */
.table-container {
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  overflow: hidden;
  border: 1px solid #e5e7eb;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  background-color: #f9fafb;
  padding: 0.75rem 1.5rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
}

.data-table td {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #f3f4f6;
  color: #1f2937;
  font-size: 0.875rem;
}

.data-table tr:last-child td { border-bottom: none; }
.data-table tr:hover { background-color: #f9fafb; }

.col-actions, .cell-actions { text-align: right; }

.status-badge {
  display: inline-flex;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-published {
  background-color: #d1fae5;
  color: #065f46;
}

.status-draft {
  background-color: #f3f4f6;
  color: #374151;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  margin-left: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  transition: colors 0.2s;
}

.btn-text { color: #4f46e5; }
.btn-text:hover { color: #3730a3; background-color: #eef2ff; }

.btn-edit { color: #2563eb; }
.btn-edit:hover { color: #1e40af; background-color: #eff6ff; }

.btn-delete { color: #dc2626; }
.btn-delete:hover { color: #991b1b; background-color: #fef2f2; }

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>

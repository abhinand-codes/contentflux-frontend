<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import api from '../../api/http';
import { useNotificationStore } from '../../stores/notification';

const router = useRouter();
const route = useRoute();
const notificationStore = useNotificationStore();

const form = ref({
  title: '',
  content: '',
  status: 'draft',
});

const errors = ref({});
const loading = ref(false);
const fetching = ref(true);

onMounted(async () => {
  try {
    fetching.value = true;
    const res = await api.get(`/admin/blogs/${route.params.id}`);
    const blog = res.data?.data || res.data;
    form.value = {
      title: blog.title || '',
      content: blog.content || '',
      status: blog.status || 'draft',
    };
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to load blog';
    notificationStore.add(msg, 'error');
    console.error('Error loading blog:', err);
    router.push('/admin/blogs');
  } finally {
    fetching.value = false;
  }
});

const validate = () => {
  errors.value = {};
  let isValid = true;
  
  if (!form.value.title.trim()) {
    errors.value.title = 'Title is required';
    isValid = false;
  }
  
  return isValid;
};

const submit = async () => {
  if (!validate()) return;
  
  try {
    loading.value = true;
    await api.put(`/admin/blogs/${route.params.id}`, form.value);
    notificationStore.add('Blog updated successfully', 'success');
    router.push('/admin/blogs');
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to update blog';
    notificationStore.add(msg, 'error');
    console.error('Error updating blog:', err);
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Edit Blog</h1>
    </div>
    
    <div v-if="fetching" class="loading-state">
      <div class="spinner"></div>
      <span>Loading blog...</span>
    </div>
    
    <form v-else @submit.prevent="submit" class="blog-form">
      
      <!-- Title Input -->
      <div class="form-group">
        <label class="form-label">Title</label>
        <input 
          v-model="form.title" 
          type="text" 
          class="form-input"
          :class="{'has-error': errors.title}"
          placeholder="Enter blog title"
        />
        <p v-if="errors.title" class="error-text">{{ errors.title }}</p>
      </div>
      
      <!-- Content Input -->
      <div class="form-group">
        <label class="form-label">Content</label>
        <textarea 
          v-model="form.content" 
          rows="12"
          class="form-textarea"
          placeholder="Write your blog content here..."
        ></textarea>
      </div>
      
      <!-- Status Select -->
      <div class="form-group">
        <label class="form-label">Status</label>
        <select v-model="form.status" class="form-select">
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <p class="help-text">Draft blogs are not visible to users.</p>
      </div>
      
      <!-- Actions -->
      <div class="form-actions">
        <button 
          type="submit" 
          :disabled="loading"
          class="btn btn-primary"
        >
          {{ loading ? 'Updating...' : 'Update Blog' }}
        </button>
        <button 
          type="button" 
          @click="router.push('/admin/blogs')"
          class="btn btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.page-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.page-header {
  margin-bottom: 2rem;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.blog-form {
  background: white;
  padding: 2rem;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border: 1px solid #e5e7eb;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-input, .form-textarea, .form-select {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  font-size: 1rem;
  color: #1f2937;
  transition: border-color 0.2s, box-shadow 0.2s;
  background-color: #fff;
}

.form-input:focus, .form-textarea:focus, .form-select:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

.has-error {
  border-color: #ef4444;
}

.error-text {
  color: #ef4444;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.help-text {
  color: #6b7280;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #f3f4f6;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background-color: #4f46e5;
  color: white;
}

.btn-primary:hover {
  background-color: #4338ca;
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: white;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background-color: #f9fafb;
}

/* Fix resizing for textarea */
.form-textarea {
  resize: vertical;
  min-height: 15rem;
}

.loading-state {
  text-align: center;
  padding: 4rem 0;
  color: #6b7280;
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
</style>

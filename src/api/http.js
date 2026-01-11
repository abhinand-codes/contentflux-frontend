import axios from 'axios';
import { useAuthStore } from '../stores/auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token from Pinia store
api.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }
  return config;
});

// Response interceptor for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const authStore = useAuthStore();
    
    if (error.response) {
      const status = error.response.status;
      
      if (status === 401) {
        // Unauthorized - clear auth and redirect to login
        authStore.user = null;
        authStore.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Use window.location to avoid router dependency
        if (window.location.pathname !== '/') {
          window.location.href = '/';
        }
      } else if (status === 403) {
        // Forbidden - redirect based on role
        const userRole = authStore.user?.role?.name;
        if (userRole === 'admin') {
          window.location.href = '/admin/dashboard';
        } else {
          window.location.href = '/feed';
        }
      }
    } else if (error.request) {
      // Network error
      console.error('Network error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

export default api;

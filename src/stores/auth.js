import { defineStore } from 'pinia';
import api from '../api/http';

export const useAuthStore = defineStore('auth', {
  state: () => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    return {
      user: storedUser ? JSON.parse(storedUser) : null,
      token: token,
    };
  },

  getters: {
    isAuthenticated: (state) => {
      return !!(state.token && state.user);
    },
  },

  actions: {
    async login(credentials) {
      const res = await api.post('/login', credentials);

      this.token = res.data.token;
      this.user = res.data.user;

      localStorage.setItem('token', this.token);
      localStorage.setItem('user', JSON.stringify(this.user));
    },

    async logout() {
      try {
        await api.post('/logout');
      } catch (err) {
        console.error('Error logging out:', err);
      } finally {
        this.user = null;
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    },
  },
});

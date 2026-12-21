import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { requiresAuth, requiresRole } from './guards';
import { useAuthStore } from '../stores/auth';

function signedIn(roleName) {
  const auth = useAuthStore();
  auth.token = 'token-123';
  auth.user = { id: 1, name: 'Test', role: roleName ? { name: roleName } : undefined };
}

describe('route guards', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  describe('requiresAuth', () => {
    it('sends signed-out visitors to the login page', () => {
      const next = vi.fn();
      requiresAuth({}, {}, next);
      expect(next).toHaveBeenCalledWith({ path: '/' });
    });

    it('needs both a token and a user', () => {
      const auth = useAuthStore();
      auth.token = 'token-123';
      const next = vi.fn();
      requiresAuth({}, {}, next);
      expect(next).toHaveBeenCalledWith({ path: '/' });
    });

    it('lets a signed-in user through', () => {
      signedIn('user');
      const next = vi.fn();
      requiresAuth({}, {}, next);
      expect(next).toHaveBeenCalledWith();
    });
  });

  describe('requiresRole', () => {
    it('sends signed-out visitors to the login page', () => {
      const next = vi.fn();
      requiresRole(['admin'])({}, {}, next);
      expect(next).toHaveBeenCalledWith({ path: '/' });
    });

    it('lets a user with an allowed role through', () => {
      signedIn('admin');
      const next = vi.fn();
      requiresRole(['admin'])({}, {}, next);
      expect(next).toHaveBeenCalledWith();
    });

    it('accepts any role in a list of allowed roles', () => {
      signedIn('user');
      const next = vi.fn();
      requiresRole(['admin', 'user'])({}, {}, next);
      expect(next).toHaveBeenCalledWith();
    });

    it('bounces a reader out of admin pages to their feed', () => {
      signedIn('user');
      const next = vi.fn();
      requiresRole(['admin'])({}, {}, next);
      expect(next).toHaveBeenCalledWith({ path: '/feed' });
    });

    it('bounces an admin out of reader pages to the dashboard', () => {
      signedIn('admin');
      const next = vi.fn();
      requiresRole(['user'])({}, {}, next);
      expect(next).toHaveBeenCalledWith({ path: '/admin/dashboard' });
    });

    it('treats a user with no role as a reader', () => {
      signedIn(undefined);
      const next = vi.fn();
      requiresRole(['admin'])({}, {}, next);
      expect(next).toHaveBeenCalledWith({ path: '/feed' });
    });
  });
});

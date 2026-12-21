import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

vi.mock('../api/http', () => ({
  default: { post: vi.fn() },
}));

import api from '../api/http';
import { useAuthStore } from './auth';

const user = { id: 7, name: 'Asha', role: { name: 'user' } };

describe('auth store', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    setActivePinia(createPinia());
  });

  it('starts signed out when nothing is stored', () => {
    const auth = useAuthStore();
    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
    expect(auth.isAuthenticated).toBe(false);
  });

  it('restores the session from localStorage', () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', JSON.stringify(user));
    setActivePinia(createPinia());

    const auth = useAuthStore();

    expect(auth.token).toBe('abc');
    expect(auth.user).toEqual(user);
    expect(auth.isAuthenticated).toBe(true);
  });

  it('is only authenticated with both a token and a user', () => {
    const auth = useAuthStore();
    auth.token = 'abc';
    expect(auth.isAuthenticated).toBe(false);

    auth.user = user;
    expect(auth.isAuthenticated).toBe(true);
  });

  it('login posts the credentials and stores the session in state and localStorage', async () => {
    api.post.mockResolvedValue({ data: { token: 'new-token', user } });
    const auth = useAuthStore();

    await auth.login({ email: 'asha@example.com', password: 'secret123' });

    expect(api.post).toHaveBeenCalledWith('/login', { email: 'asha@example.com', password: 'secret123' });
    expect(auth.token).toBe('new-token');
    expect(auth.user).toEqual(user);
    expect(localStorage.getItem('token')).toBe('new-token');
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(user);
  });

  it('login leaves the store signed out when the request fails', async () => {
    api.post.mockRejectedValue(new Error('Invalid credentials'));
    const auth = useAuthStore();

    await expect(auth.login({ email: 'x', password: 'y' })).rejects.toThrow('Invalid credentials');

    expect(auth.isAuthenticated).toBe(false);
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('logout clears the session', async () => {
    api.post.mockResolvedValue({});
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', JSON.stringify(user));
    setActivePinia(createPinia());
    const auth = useAuthStore();

    await auth.logout();

    expect(api.post).toHaveBeenCalledWith('/logout');
    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('logout still clears the session when the server call fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    api.post.mockRejectedValue(new Error('network down'));
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', JSON.stringify(user));
    setActivePinia(createPinia());
    const auth = useAuthStore();

    await auth.logout();

    expect(auth.isAuthenticated).toBe(false);
    expect(localStorage.getItem('token')).toBeNull();
  });
});

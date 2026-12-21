import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import api from './http';
import { useAuthStore } from '../stores/auth';

// axios keeps registered interceptors in `handlers`; calling them directly lets us
// test our logic without a network or a mock adapter.
const addAuthHeader = api.interceptors.request.handlers[0].fulfilled;
const onResponseError = api.interceptors.response.handlers[0].rejected;

describe('api client', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('points at the local API by default', () => {
    expect(api.defaults.baseURL).toBe('http://localhost:8000/api');
  });

  it('adds the bearer token to outgoing requests when signed in', () => {
    useAuthStore().token = 'abc123';

    const config = addAuthHeader({ headers: {} });

    expect(config.headers.Authorization).toBe('Bearer abc123');
  });

  it('sends no Authorization header when signed out', () => {
    const config = addAuthHeader({ headers: {} });

    expect(config.headers.Authorization).toBeUndefined();
  });

  it('clears the session and rejects on a 401', async () => {
    const auth = useAuthStore();
    auth.token = 'expired';
    auth.user = { id: 1 };
    localStorage.setItem('token', 'expired');
    localStorage.setItem('user', '{"id":1}');
    const error = { response: { status: 401 } };

    await expect(onResponseError(error)).rejects.toBe(error);

    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('logs and rejects on a network error with no response', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = { request: {}, message: 'Network Error' };

    await expect(onResponseError(error)).rejects.toBe(error);

    expect(spy).toHaveBeenCalledWith('Network error:', 'Network Error');
  });
});

import { API_URL } from './config';

export async function api(path, options = {}) {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('dsi_token')
      : null;

  const {
    timeout = 30000,
    ...fetchOptions
  } = options;

  const headers = {
    ...(fetchOptions.body instanceof FormData
      ? {}
      : {
          'Content-Type': 'application/json',
        }),
    ...(fetchOptions.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  let timer = null;

  if (timeout > 0) {
    timer = setTimeout(() => {
      controller.abort();
    }, timeout);
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...fetchOptions,
      headers,
      cache: 'no-store',
      signal: controller.signal,
    });

    let data = {};

    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (response.status === 401) {
      if (
        typeof window !== 'undefined' &&
        path !== '/auth/login'
      ) {
        localStorage.removeItem('dsi_token');
        localStorage.removeItem('dsi_user');
      }

      throw new Error(
        data?.message || 'Unauthorized'
      );
    }

    if (!response.ok) {
      throw new Error(
        data?.message ||
          `Request failed (${response.status})`
      );
    }

    return data;
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(
        timeout >= 60000
          ? 'Upload timeout. Please check your internet/Cloudinary connection and try again.'
          : 'Request timeout. Please try again.'
      );
    }

    throw error;
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}
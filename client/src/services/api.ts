import axios from 'axios';
import { supabase } from '../lib/supabase';

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').trim();
export const API_BASE_URL = rawBaseUrl.endsWith('/api')
  ? rawBaseUrl
  : `${rawBaseUrl.replace(/\/+$/, '')}/api`;

if (typeof window !== 'undefined') {
  if (
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    API_BASE_URL.includes('localhost')
  ) {
    console.warn(
      `⚠️ [AssistU] Frontend is hosted at '${window.location.origin}', but API_BASE_URL is pointing to '${API_BASE_URL}'. ` +
      `External devices cannot reach your PC's localhost:5000. ` +
      `Configure VITE_API_BASE_URL in your hosting provider (e.g. Vercel) to your deployed backend URL.`
    );
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 1 minute (60 seconds)
});

// Request interceptor to automatically inject Supabase JWT or local auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        config.headers.Authorization = `Bearer ${session.access_token}`;
        return config;
      }
    } catch {
      // Supabase unconfigured or offline
    }

    try {
      const raw = localStorage.getItem('assistu_local_user');
      if (raw) {
        const u = JSON.parse(raw);
        config.headers.Authorization = `Bearer local-dev-token-${u.id}:::${u.role || 'ADMIN'}:::${u.email}:::${u.name || 'User'}`;
      }
    } catch {
      // ignore
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors cleanly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    return Promise.reject(new Error(message));
  }
);

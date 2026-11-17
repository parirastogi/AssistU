import axios from 'axios';
import { supabase } from '../lib/supabase';

let rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
// Automatically normalize API base URL so missing trailing /api from Vercel env works seamlessly
if (rawBaseUrl && !rawBaseUrl.endsWith('/api') && !rawBaseUrl.endsWith('/api/')) {
  rawBaseUrl = rawBaseUrl.replace(/\/+$/, '') + '/api';
}
const API_BASE_URL = rawBaseUrl;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 8000,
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

import axios from 'axios';
import { env } from '../config/env';
import { useAuthStore } from '../store/useAuthStore';

/**
 * Pre-configured Axios client for Centralis Core API communication.
 * The base URL comes from VITE_API_URL (empty means the same origin as the page).
 */
export const apiClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

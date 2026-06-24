import axios from 'axios';
import { API_BASE_URL, TOKEN_KEY, ROUTES } from '@/shared/config/constants';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// Подставляем JWT в каждый запрос
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// При 401 — разлогиниваем
apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && !location.pathname.includes('login')) {
      localStorage.removeItem(TOKEN_KEY);
      location.href = ROUTES.login;
    }
    return Promise.reject(error);
  },
);

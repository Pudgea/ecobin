export const TOKEN_KEY = 'tbo_admin_token';

export const ROUTES = {
  login: '/login',
  dashboard: '/',
  analytics: '/analytics',
  users: '/users',
  buildings: '/buildings',
  events: '/events',
  audit: '/audit',
} as const;

// Базовый путь API. В Docker/проде nginx проксирует /api на backend.
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

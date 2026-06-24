import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import { TOKEN_KEY } from '@/shared/config/constants';

interface LoginResponse {
  token: string;
  admin: { id: number; email: string; name: string };
}

export const useLogin = () =>
  useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      apiClient.post<LoginResponse>('/api/auth/login', data).then((r) => r.data),
    onSuccess: (data) => {
      localStorage.setItem(TOKEN_KEY, data.token);
    },
  });

export const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export const isAuthenticated = () => Boolean(localStorage.getItem(TOKEN_KEY));

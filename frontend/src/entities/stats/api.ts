import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import type { DashboardData, AnalyticsData } from './types';

export const useDashboard = () =>
  useQuery({
    queryKey: ['dashboard'],
    queryFn: () => apiClient.get<DashboardData>('/api/admin/dashboard').then((r) => r.data),
  });

export const useAnalytics = (days = 30) =>
  useQuery({
    queryKey: ['analytics', days],
    queryFn: () =>
      apiClient
        .get<AnalyticsData>('/api/admin/analytics', { params: { days } })
        .then((r) => r.data),
  });

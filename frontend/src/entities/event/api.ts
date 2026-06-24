import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import type { AccessEvent, AuditLog, Paginated } from './types';

export const useAccessEvents = (page: number, pageSize: number) =>
  useQuery({
    queryKey: ['events', page, pageSize],
    queryFn: () =>
      apiClient
        .get<Paginated<AccessEvent>>('/api/admin/events', { params: { page, pageSize } })
        .then((r) => r.data),
  });

export const useAuditLogs = (page: number, pageSize: number) =>
  useQuery({
    queryKey: ['audit', page, pageSize],
    queryFn: () =>
      apiClient
        .get<Paginated<AuditLog>>('/api/admin/audit', { params: { page, pageSize } })
        .then((r) => r.data),
  });

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import type { Building, Apartment } from './types';

export const useBuildings = () =>
  useQuery({
    queryKey: ['buildings'],
    queryFn: () => apiClient.get<Building[]>('/api/admin/buildings').then((r) => r.data),
  });

export const useApartments = (entranceId?: number) =>
  useQuery({
    queryKey: ['apartments', entranceId],
    enabled: entranceId !== undefined,
    queryFn: () =>
      apiClient
        .get<Apartment[]>('/api/admin/apartments', { params: { entranceId } })
        .then((r) => r.data),
  });

const invalidate = (qc: ReturnType<typeof useQueryClient>) =>
  qc.invalidateQueries({ queryKey: ['buildings'] });

export const useCreateBuilding = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; address: string }) =>
      apiClient.post('/api/admin/buildings', data).then((r) => r.data),
    onSuccess: () => invalidate(qc),
  });
};

export const useDeleteBuilding = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/admin/buildings/${id}`),
    onSuccess: () => invalidate(qc),
  });
};

export const useCreateEntrance = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { buildingId: number; number: number }) =>
      apiClient.post('/api/admin/entrances', data).then((r) => r.data),
    onSuccess: () => invalidate(qc),
  });
};

export const useCreateApartment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { entranceId: number; number: number; floor?: number }) =>
      apiClient.post('/api/admin/apartments', data).then((r) => r.data),
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({ queryKey: ['apartments', vars.entranceId] }),
  });
};

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { MissionFilters } from '@skill-rent/shared';

export const useMissionFeed = (filters: MissionFilters) =>
  useInfiniteQuery({
    queryKey: ['missions', 'feed', filters],
    queryFn: ({ pageParam = 1 }) =>
      api.get('/missions', { params: { ...filters, page: pageParam } }).then((r) => r.data),
    getNextPageParam: (lastPage, allPages) => (lastPage.hasMore ? allPages.length + 1 : undefined),
    initialPageParam: 1,
  });

export const useAcceptMission = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (missionId: string) => api.post(`/missions/${missionId}/accept`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['missions'] }),
  });
};

export interface CreateMissionPayload {
  title: string;
  description: string;
  category: string;
  urgency: string;
  budget: { amount: number; type: string; currency: string };
  location?: { address?: string; coordinates: { type: 'Point'; coordinates: [number, number] }; isRemote: boolean };
  missionType?: string;
}

export const useCreateMission = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateMissionPayload) => api.post('/missions', data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['missions'] }),
  });
};

export const useCompleteMission = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (missionId: string) => api.post(`/missions/${missionId}/complete`).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['missions'] }),
  });
};

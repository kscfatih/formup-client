import apiClient from '../client';
import { HedefOdul, CreateHedefOdulDto } from '@/lib/types/api';

export const goalsApi = {
  getAll: async (): Promise<HedefOdul[]> => {
    const response = await apiClient.get<HedefOdul[]>('/api/hedef-odul/');
    return response.data;
  },

  getById: async (id: number): Promise<HedefOdul> => {
    const response = await apiClient.get<HedefOdul>(`/api/hedef-odul/${id}/`);
    return response.data;
  },

  create: async (data: CreateHedefOdulDto): Promise<HedefOdul> => {
    const response = await apiClient.post<HedefOdul>('/api/hedef-odul/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateHedefOdulDto>): Promise<HedefOdul> => {
    const response = await apiClient.patch<HedefOdul>(`/api/hedef-odul/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/hedef-odul/${id}/`);
  },
};



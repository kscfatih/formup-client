import apiClient from '../client';
import { Bildirim, CreateBildirimDto } from '@/lib/types/api';

export const notificationsApi = {
  getAll: async (): Promise<Bildirim[]> => {
    const response = await apiClient.get<Bildirim[]>('/api/bildirimler/');
    return response.data;
  },

  getById: async (id: number): Promise<Bildirim> => {
    const response = await apiClient.get<Bildirim>(`/api/bildirimler/${id}/`);
    return response.data;
  },

  create: async (data: CreateBildirimDto): Promise<Bildirim> => {
    const response = await apiClient.post<Bildirim>('/api/bildirimler/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateBildirimDto>): Promise<Bildirim> => {
    const response = await apiClient.patch<Bildirim>(`/api/bildirimler/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/bildirimler/${id}/`);
  },
};



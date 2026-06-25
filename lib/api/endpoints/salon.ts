import apiClient from '../client';
import { Salon, CreateSalonDto } from '@/lib/types/api';

export const salonApi = {
  getAll: async (): Promise<Salon[]> => {
    const response = await apiClient.get<Salon[]>('/api/salonlar/');
    return response.data;
  },

  getById: async (id: number): Promise<Salon> => {
    const response = await apiClient.get<Salon>(`/api/salonlar/${id}/`);
    return response.data;
  },

  create: async (data: CreateSalonDto): Promise<Salon> => {
    const response = await apiClient.post<Salon>('/api/salonlar/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateSalonDto>): Promise<Salon> => {
    const response = await apiClient.patch<Salon>(`/api/salonlar/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/salonlar/${id}/`);
  },
};



import apiClient from '../client';
import { UyelikPaketleri, CreatePackageDto } from '@/lib/types/api';

export const packageApi = {
  getAll: async (): Promise<UyelikPaketleri[]> => {
    const response = await apiClient.get<UyelikPaketleri[]>('/api/paketler/');
    return response.data;
  },

  getById: async (id: number): Promise<UyelikPaketleri> => {
    const response = await apiClient.get<UyelikPaketleri>(`/api/paketler/${id}/`);
    return response.data;
  },

  create: async (data: CreatePackageDto): Promise<UyelikPaketleri> => {
    const response = await apiClient.post<UyelikPaketleri>('/api/paketler/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreatePackageDto>): Promise<UyelikPaketleri> => {
    const response = await apiClient.patch<UyelikPaketleri>(`/api/paketler/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/paketler/${id}/`);
  },
};



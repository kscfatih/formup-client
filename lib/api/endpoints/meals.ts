import apiClient from '../client';
import { Yemekler, CreateYemeklerDto, BeslenmeProgrami, CreateBeslenmeProgramiDto } from '@/lib/types/api';

export const mealsApi = {
  getAll: async (): Promise<Yemekler[]> => {
    const response = await apiClient.get<Yemekler[]>('/api/yemekler/');
    return response.data;
  },

  getById: async (id: number): Promise<Yemekler> => {
    const response = await apiClient.get<Yemekler>(`/api/yemekler/${id}/`);
    return response.data;
  },

  create: async (data: CreateYemeklerDto): Promise<Yemekler> => {
    const response = await apiClient.post<Yemekler>('/api/yemekler/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateYemeklerDto>): Promise<Yemekler> => {
    const response = await apiClient.patch<Yemekler>(`/api/yemekler/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/yemekler/${id}/`);
  },

  /**
   * Eğitmenin öğrenciye NosyAPI tarifi ataması için özel metod
   * Backend otomatik olarak is_assignment=True ve assigned_by ayarlar
   */
  assignRecipeToStudent: async (data: CreateYemeklerDto): Promise<Yemekler> => {
    return mealsApi.create(data);
  },

  getBeslenmePrograms: async (ogrenciId?: number): Promise<BeslenmeProgrami[]> => {
    const params = ogrenciId != null ? { ogrenci: ogrenciId } : undefined;
    const response = await apiClient.get<BeslenmeProgrami[]>('/api/beslenme-programlari/', { params });
    return response.data;
  },

  createBeslenmeProgram: async (data: CreateBeslenmeProgramiDto): Promise<BeslenmeProgrami> => {
    const response = await apiClient.post<BeslenmeProgrami>('/api/beslenme-programlari/', data);
    return response.data;
  },

  deleteBeslenmeProgram: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/beslenme-programlari/${id}/`);
  },
};



import apiClient from '../client';
import { Ogrenci, CreateOgrenciDto, OgrenciFiziksel, CreateOgrenciFizikselDto } from '@/lib/types/api';

export const studentApi = {
  // Student CRUD
  getAll: async (): Promise<Ogrenci[]> => {
    const response = await apiClient.get<Ogrenci[]>('/api/ogrenciler/');
    return response.data;
  },

  getById: async (id: number): Promise<Ogrenci> => {
    const response = await apiClient.get<Ogrenci>(`/api/ogrenciler/${id}/`);
    return response.data;
  },

  create: async (data: CreateOgrenciDto): Promise<Ogrenci> => {
    const response = await apiClient.post<Ogrenci>('/api/ogrenciler/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateOgrenciDto>): Promise<Ogrenci> => {
    const response = await apiClient.patch<Ogrenci>(`/api/ogrenciler/${id}/`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/ogrenciler/${id}/`);
  },

  assignTrainer: async (studentId: number, trainerId: number): Promise<void> => {
    await apiClient.post(`/api/ogrenciler/${studentId}/assign-egitmen/`, {
      egitmen_id: trainerId,
    });
  },

  // Physical measurements
  getMeasurements: async (): Promise<OgrenciFiziksel[]> => {
    const response = await apiClient.get<OgrenciFiziksel[]>('/api/ogrenci-fiziksel/');
    return response.data;
  },

  getMeasurementById: async (id: number): Promise<OgrenciFiziksel> => {
    const response = await apiClient.get<OgrenciFiziksel>(`/api/ogrenci-fiziksel/${id}/`);
    return response.data;
  },

  createMeasurement: async (data: CreateOgrenciFizikselDto): Promise<OgrenciFiziksel> => {
    const response = await apiClient.post<OgrenciFiziksel>('/api/ogrenci-fiziksel/', data);
    return response.data;
  },

  updateMeasurement: async (id: number, data: Partial<CreateOgrenciFizikselDto>): Promise<OgrenciFiziksel> => {
    const response = await apiClient.patch<OgrenciFiziksel>(`/api/ogrenci-fiziksel/${id}/`, data);
    return response.data;
  },

  deleteMeasurement: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/ogrenci-fiziksel/${id}/`);
  },
};



import apiClient from '../client';
import {
  Hareketler,
  CreateHareketlerDto,
  OgrenciHareketleri,
  CreateOgrenciHareketleriDto,
  AntrenmanProgrami,
  CreateAntrenmanProgramiDto,
} from '@/lib/types/api';

export const workoutApi = {
  // Exercises (Hareketler)
  getExercises: async (): Promise<Hareketler[]> => {
    const response = await apiClient.get<Hareketler[]>('/api/hareketler/');
    return response.data;
  },

  getExerciseById: async (id: number): Promise<Hareketler> => {
    const response = await apiClient.get<Hareketler>(`/api/hareketler/${id}/`);
    return response.data;
  },

  createExercise: async (data: CreateHareketlerDto): Promise<Hareketler> => {
    const formData = new FormData();
    formData.append('adi', data.adi);
    formData.append('dokuman', data.dokuman);

    const response = await apiClient.post<Hareketler>('/api/hareketler/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateExercise: async (id: number, data: Partial<CreateHareketlerDto>): Promise<Hareketler> => {
    const formData = new FormData();
    if (data.adi) formData.append('adi', data.adi);
    if (data.dokuman) formData.append('dokuman', data.dokuman);

    const response = await apiClient.patch<Hareketler>(`/api/hareketler/${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteExercise: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/hareketler/${id}/`);
  },

  // Student Exercise Plans (Öğrenci Hareketleri)
  getStudentExercises: async (): Promise<OgrenciHareketleri[]> => {
    const response = await apiClient.get<OgrenciHareketleri[]>('/api/ogrenci-hareketleri/');
    return response.data;
  },

  getStudentExerciseById: async (id: number): Promise<OgrenciHareketleri> => {
    const response = await apiClient.get<OgrenciHareketleri>(`/api/ogrenci-hareketleri/${id}/`);
    return response.data;
  },

  createStudentExercise: async (data: CreateOgrenciHareketleriDto): Promise<OgrenciHareketleri> => {
    const response = await apiClient.post<OgrenciHareketleri>('/api/ogrenci-hareketleri/', data);
    return response.data;
  },

  updateStudentExercise: async (id: number, data: Partial<CreateOgrenciHareketleriDto>): Promise<OgrenciHareketleri> => {
    const response = await apiClient.patch<OgrenciHareketleri>(`/api/ogrenci-hareketleri/${id}/`, data);
    return response.data;
  },

  deleteStudentExercise: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/ogrenci-hareketleri/${id}/`);
  },

  markExerciseCompleted: async (id: number): Promise<void> => {
    await apiClient.put(`/api/ogrenci-hareketleri/${id}/completed/`, {});
  },

  getPrograms: async (ogrenciId?: number): Promise<AntrenmanProgrami[]> => {
    const params = ogrenciId != null ? { ogrenci: ogrenciId } : undefined;
    const response = await apiClient.get<AntrenmanProgrami[]>('/api/antrenman-programlari/', { params });
    return response.data;
  },

  createProgram: async (data: CreateAntrenmanProgramiDto): Promise<AntrenmanProgrami> => {
    const response = await apiClient.post<AntrenmanProgrami>('/api/antrenman-programlari/', data);
    return response.data;
  },

  deleteProgram: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/antrenman-programlari/${id}/`);
  },
};



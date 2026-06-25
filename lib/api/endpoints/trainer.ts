import apiClient from '../client';
import { Egitmen, CreateEgitmenDto } from '@/lib/types/api';

export const trainerApi = {
  getAll: async (): Promise<Egitmen[]> => {
    const response = await apiClient.get<Egitmen[]>('/api/egitmenler/');
    return response.data;
  },

  getById: async (id: number): Promise<Egitmen> => {
    const response = await apiClient.get<Egitmen>(`/api/egitmenler/${id}/`);
    return response.data;
  },

  create: async (data: CreateEgitmenDto): Promise<Egitmen> => {
    const formData = new FormData();
    
    // Add user nested object fields (Django REST Framework nested format)
    // Backend phone_number bekliyor, username değil
    formData.append('user[phone_number]', data.user.username); // username as phone_number
    formData.append('user[first_name]', data.user.first_name);
    formData.append('user[last_name]', data.user.last_name);
    formData.append('user[email]', data.user.email);
    formData.append('user[password]', data.user.password);
    
    formData.append('salon', data.salon.toString());
    
    if (data.oz_gecmis) formData.append('oz_gecmis', data.oz_gecmis);
    if (data.egitim_alani) formData.append('egitim_alani', data.egitim_alani);
    if (data.resim) formData.append('resim', data.resim);
    if (data.sertifika) formData.append('sertifika', data.sertifika);

    const response = await apiClient.post<Egitmen>('/api/egitmenler/', formData, {
      headers: { 'Content-Type': undefined } as Record<string, unknown>,
    });
    return response.data;
  },

  update: async (id: number, data: Partial<CreateEgitmenDto>): Promise<Egitmen> => {
    const formData = new FormData();
    
    if (data.salon) formData.append('salon', data.salon.toString());
    if (data.oz_gecmis !== undefined) formData.append('oz_gecmis', data.oz_gecmis || '');
    if (data.egitim_alani !== undefined) formData.append('egitim_alani', data.egitim_alani);
    if (data.resim) formData.append('resim', data.resim);
    if (data.sertifika) formData.append('sertifika', data.sertifika);

    const response = await apiClient.patch<Egitmen>(`/api/egitmenler/${id}/`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/egitmenler/${id}/`);
  },
};



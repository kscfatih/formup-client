import apiClient from '../client';

export interface SistemAyarlari {
  id: number;
  app_name: string;
  logo: string | null;
  pwa_icon: string | null;
  logo_url: string | null;
  pwa_icon_url: string | null;
  status: boolean;
  created_date: string;
  updated_date: string;
}

export const systemSettingsApi = {
  get: async (): Promise<SistemAyarlari> => {
    const response = await apiClient.get<SistemAyarlari>('/api/sistem-ayarlari/');
    return response.data;
  },
};

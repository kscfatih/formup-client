import apiClient from '../client';

export interface PushSubscribePayload {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export const pushApi = {
  getVapidPublicKey: async (): Promise<{ vapid_public_key: string }> => {
    const response = await apiClient.get<{ vapid_public_key: string }>('/api/push/vapid-public-key/');
    return response.data;
  },

  subscribe: async (payload: PushSubscribePayload): Promise<{ status: string; created?: boolean }> => {
    const response = await apiClient.post<{ status: string; created?: boolean }>('/api/push/subscribe/', payload);
    return response.data;
  },
};

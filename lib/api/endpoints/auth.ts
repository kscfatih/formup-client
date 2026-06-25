import apiClient, { TokenService } from '../client';
import { AuthResponse, UserProfile } from '@/lib/types/api';

export const authApi = {
  // Login
  login: async (username: string, password: string): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/api/token/', {
      username,
      password,
    });
    
    // Save tokens
    if (response.data.access && response.data.refresh) {
      TokenService.setTokens(response.data.access, response.data.refresh);
    }
    
    return response.data;
  },

  // Refresh token
  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/api/token/refresh/', {
      refresh: refreshToken,
    });
    return response.data;
  },

  // Logout
  logout: async (): Promise<void> => {
    const refreshToken = TokenService.getRefreshToken();
    if (refreshToken) {
      try {
        await apiClient.post('/api/logout/', {
          refresh: refreshToken,
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    TokenService.clearTokens();
  },

  // Get user profile
  getUserProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get<UserProfile>('/api/user-profile/');
    return response.data;
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!TokenService.getAccessToken();
  },
};



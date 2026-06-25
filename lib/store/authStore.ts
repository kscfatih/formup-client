import axios from 'axios';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile } from '@/lib/types/api';
import { authApi } from '@/lib/api';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  _hasHydrated: boolean;
  login: (username: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<UserProfile | null>;
  setUser: (user: UserProfile | null) => void;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true, // Start with true to prevent immediate redirects
      _hasHydrated: false,

      login: async (username: string, password: string) => {
        set({ isLoading: true });
        try {
          // Get tokens
          await authApi.login(username, password);
          
          // Get user profile
          const userProfile = await authApi.getUserProfile();
          
          set({
            user: userProfile,
            isAuthenticated: true,
            isLoading: false,
          });
          
          return userProfile;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await authApi.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      refreshUser: async (): Promise<UserProfile | null> => {
        set({ isLoading: true });
        try {
          const userProfile = await authApi.getUserProfile();
          set({
            user: userProfile,
            isAuthenticated: true,
            isLoading: false,
          });
          return userProfile;
        } catch (error) {
          // Yalnızca 401 ile oturumu düşür; ağ kesintisi / sunucu hatasında token + store korunur (PWA arka plan)
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            });
            return null;
          }
          set({ isLoading: false });
          return get().user;
        }
      },

      setUser: (user: UserProfile | null) => {
        set({
          user,
          isAuthenticated: !!user,
        });
      },

      setHasHydrated: (state: boolean) => {
        set({ _hasHydrated: state, isLoading: !state });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        // _hasHydrated is not persisted, it's runtime only
      }),
      onRehydrateStorage: () => (state, err) => {
        if (err) {
          console.error('auth-storage rehydration error:', err);
        }
        if (state) {
          state._hasHydrated = true;
          state.isLoading = false;
        } else {
          queueMicrotask(() => {
            useAuthStore.setState({ _hasHydrated: true, isLoading: false });
          });
        }
      },
    }
  )
);



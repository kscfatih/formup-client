'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/authStore';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, _hasHydrated, setUser, refreshUser } = useAuthStore();
  const hasRedirected = useRef(false);
  const hasTriedRefresh = useRef(false);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      const token = localStorage.getItem('access_token');
      const { isAuthenticated: authed } = useAuthStore.getState();
      if (token && !authed) {
        hasTriedRefresh.current = false;
        void refreshUser();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refreshUser]);

  useEffect(() => {
    // Wait for auth state to be loaded
    if (isLoading || !_hasHydrated) return;

    // Prevent multiple redirects
    if (hasRedirected.current) return;

    // Token kontrolü - eğer token yoksa ama isAuthenticated true ise, state'i temizle
    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    if (isAuthenticated && !accessToken) {
      // Token yok ama authenticated görünüyor - state'i temizle
      setUser(null);
      hasRedirected.current = true;
      router.push('/login');
      return;
    }

    if (!isAuthenticated && accessToken && !hasTriedRefresh.current) {
      hasTriedRefresh.current = true;
      void refreshUser().then((profile) => {
        if (!profile && !localStorage.getItem('access_token')) {
          hasRedirected.current = true;
          router.push('/login');
        }
      });
      return;
    }

    if (!isAuthenticated || !user) {
      if (accessToken) {
        return;
      }
      hasRedirected.current = true;
      router.push('/login');
      return;
    }

    // Redirect based on role (only once)
    hasRedirected.current = true;
    switch (user.role) {
      case 'salon_yoneticisi':
        router.push('/manager/dashboard');
        break;
      case 'egitmen':
        router.push('/trainer/dashboard');
        break;
      case 'ogrenci':
        router.push('/student/dashboard');
        break;
      default:
        router.push('/login');
    }
  }, [user, isAuthenticated, isLoading, _hasHydrated, router, setUser, refreshUser]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#151c29] via-[#1a2332] to-[#151c29]">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Yönlendiriliyor...</p>
      </div>
    </div>
  );
}

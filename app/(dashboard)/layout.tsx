'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/authStore';
import { Header } from '@/components/shared/Header';
import { BottomNav } from '@/components/shared/BottomNav';
import { Sidebar } from '@/components/shared/Sidebar';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { NotificationManager } from '@/components/shared/NotificationManager';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isLoading, _hasHydrated, setUser, refreshUser } = useAuthStore();
  const router = useRouter();
  const hasRedirected = useRef(false);
  const hasTriedRefresh = useRef(false);

  // PWA arka plandan dönüş: ağ kısaysa refreshUser bir kez başarısız kalmış olabilir; tekrar dene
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
    if (!_hasHydrated) return;

    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;

    // Token yok ama store authenticated diyor → state tutarsız, temizle ve login'e yönlendir
    if (isAuthenticated && !accessToken) {
      setUser(null);
      if (!hasRedirected.current) {
        hasRedirected.current = true;
        router.push('/login');
      }
      return;
    }

    // Token var ama store'da user yok (rehydration veya login sonrası gecikme) → bir kez profil dene
    if (!isAuthenticated && accessToken && !hasTriedRefresh.current) {
      hasTriedRefresh.current = true;
      refreshUser().then(() => {
        // refreshUser sonrası store güncellenir; effect tekrar koşacak
      });
      return;
    }

    if (isLoading) return;
    if (hasRedirected.current) return;

    // JWT hâlâ yerelde ama profil henüz yüklenemedi (ör. offline); çıkış yapma
    if (!isAuthenticated && accessToken) {
      return;
    }

    if (!isAuthenticated) {
      hasRedirected.current = true;
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, _hasHydrated, router, setUser, refreshUser]);

  // Loading: hydrate bekleniyor, auth yükleniyor veya henüz redirect olmadı
  if (isLoading || !_hasHydrated || (!isAuthenticated && !hasRedirected.current)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NotificationManager />
      <Header />
      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 4rem)' }}>
        <Sidebar role={user.role} />
        <main className="flex-1 overflow-y-auto px-4 py-6 pb-24 md:pb-6">
          <div className="container mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
      <BottomNav role={user.role} />
    </div>
  );
}



'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store/authStore';
import { ProfileOverview } from '@/components/shared/ProfileOverview';
import { UserProfile } from '@/lib/types/api';

const roleHomeRoutes: Record<NonNullable<UserProfile['role']>, string> = {
  salon_yoneticisi: '/manager',
  egitmen: '/trainer',
  ogrenci: '/student',
};

interface ProfilePageContainerProps {
  allowedRole: NonNullable<UserProfile['role']>;
  roleLabel: string;
}

export function ProfilePageContainer({
  allowedRole,
  roleLabel,
}: ProfilePageContainerProps) {
  const router = useRouter();
  const { user, setUser, logout } = useAuthStore();

  const { data: profile, isFetching, refetch, error, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: authApi.getUserProfile,
    initialData: user ?? undefined,
    staleTime: 5 * 60 * 1000,
  });

  const activeProfile = profile || user;

  useEffect(() => {
    if (profile) {
      setUser(profile);
    }
  }, [profile, setUser]);

  useEffect(() => {
    if (!user?.role) return;
    if (user.role !== allowedRole) {
      const target = roleHomeRoutes[user.role];
      router.replace(target ? `${target}/profile` : '/login');
    }
  }, [allowedRole, router, user?.role]);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <ProfileOverview
      profile={isLoading ? null : activeProfile || null}
      roleLabel={roleLabel}
      isRefreshing={isFetching}
      onRefresh={() => refetch()}
      onLogout={handleLogout}
      error={!!error}
    />
  );
}


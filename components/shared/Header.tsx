'use client';

import Image from 'next/image';
import { useAuthStore } from '@/lib/store/authStore';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { systemSettingsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, Dumbbell } from 'lucide-react';
import { toast } from 'sonner';

export function Header() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const { data: systemSettings } = useQuery({
    queryKey: ['system-settings'],
    queryFn: systemSettingsApi.get,
    staleTime: 5 * 60 * 1000,
  });

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Çıkış yapıldı');
      router.push('/login');
    } catch (error) {
      toast.error('Çıkış yapılırken hata oluştu');
    }
  };

  const getInitials = () => {
    if (!user?.profile) return 'U';
    const { ad, soyad } = user.profile;
    return `${ad?.[0] || ''}${soyad?.[0] || ''}`.toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center space-x-3">
          {systemSettings?.logo_url ? (
            <div className="relative h-10 w-10 rounded-full overflow-hidden bg-muted flex-shrink-0">
              <Image
                src={systemSettings.logo_url}
                alt={systemSettings.app_name || 'Logo'}
                fill
                className="object-contain"
                sizes="40px"
                unoptimized
              />
            </div>
          ) : (
            <div className="rounded-full bg-primary p-2">
              <Dumbbell className="h-5 w-5 text-primary-foreground" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {systemSettings?.app_name || 'FormUp'}+
            </h1>
            <p className="text-xs text-muted-foreground capitalize">
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="hidden sm:block text-right mr-2">
            <p className="text-sm font-medium">{user?.profile?.ad} {user?.profile?.soyad}</p>
          </div>
          <Avatar className="h-10 w-10 border-2 border-primary">
            <AvatarFallback className="bg-primary/20 text-primary font-semibold">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="text-muted-foreground hover:text-destructive"
            title="Çıkış Yap"
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}



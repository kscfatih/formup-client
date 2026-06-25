'use client';

import Image from 'next/image';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/store/authStore';
import { systemSettingsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Dumbbell } from 'lucide-react';

const loginSchema = z.object({
  username: z.string().min(1, 'Kullanıcı adı gerekli'),
  password: z.string().min(1, 'Şifre gerekli'),
});

type LoginForm = z.infer<typeof loginSchema>;

function getRoleDashboard(role: string | null): string {
  switch (role) {
    case 'salon_yoneticisi': return '/manager/dashboard';
    case 'egitmen': return '/trainer/dashboard';
    case 'ogrenci': return '/student/dashboard';
    default: return '/';
  }
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, isAuthenticated, _hasHydrated, setUser, refreshUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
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

  const { data: systemSettings } = useQuery({
    queryKey: ['system-settings-public'],
    queryFn: systemSettingsApi.get,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  // Zaten giriş yapılmışsa role sayfasına yönlendir (token + store tutarlı)
  useEffect(() => {
    if (!_hasHydrated) return;

    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;

    if (isAuthenticated && !accessToken) {
      setUser(null);
      return;
    }

    if (isAuthenticated && user?.role && accessToken && !hasRedirected.current) {
      hasRedirected.current = true;
      const url = searchParams?.get('redirect') && searchParams.get('redirect') !== '/login'
        ? searchParams.get('redirect')!
        : getRoleDashboard(user.role);
      router.push(url);
      return;
    }

    if (!isAuthenticated && accessToken && !hasTriedRefresh.current) {
      hasTriedRefresh.current = true;
      refreshUser().then((profile) => {
        if (profile?.role) {
          hasRedirected.current = true;
          router.push(getRoleDashboard(profile.role));
        }
      });
    }
  }, [isAuthenticated, user, _hasHydrated, router, setUser, refreshUser, searchParams]);

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const userProfile = await login(data.username, data.password);
      const redirectUrl = searchParams?.get('redirect');
      const target = redirectUrl && redirectUrl !== '/login'
        ? redirectUrl
        : getRoleDashboard(userProfile?.role ?? null);
      hasRedirected.current = true;
      toast.success('Giriş başarılı!');
      // Kısa gecikmeyle client-side yönlendir (store/navigation yarışını önler)
      setTimeout(() => router.replace(target), 50);
      // Client navigation bazen atlanabiliyor; 1 saniye sonra hâlâ login'deysek zorla yönlendir
      setTimeout(() => {
        if (typeof window !== 'undefined' && window.location.pathname === '/login') {
          window.location.href = target;
        }
      }, 1000);
    } catch (error: unknown) {
      const msg = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { detail?: string } } }).response?.data?.detail
        : null;
      toast.error(msg || 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#151c29] via-[#1a2332] to-[#151c29] p-4">
      <Card className="w-full max-w-md border-primary/20 bg-card/95 backdrop-blur">
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            {systemSettings?.logo_url ? (
              <div className="relative h-20 w-20 rounded-full overflow-hidden bg-muted flex-shrink-0">
                <Image
                  src={systemSettings.logo_url}
                  alt={systemSettings.app_name || 'Logo'}
                  fill
                  className="object-contain"
                  sizes="80px"
                  unoptimized
                />
              </div>
            ) : (
              <div className="rounded-full bg-primary p-4">
                <Dumbbell className="h-12 w-12 text-primary-foreground" />
              </div>
            )}
          </div>
          <div className="space-y-2 text-center">
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {systemSettings?.app_name || 'FormUp'}+
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Giriş yaparak devam edin
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Kullanıcı Adı</Label>
              <Input
                id="username"
                type="text"
                placeholder="Kullanıcı adınız"
                {...register('username')}
                disabled={isLoading}
                className="bg-background/50"
              />
              {errors.username && (
                <p className="text-sm text-destructive">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Şifre</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                disabled={isLoading}
                className="bg-background/50"
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Giriş yapılıyor...
                </>
              ) : (
                'Giriş Yap'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#151c29] via-[#1a2332] to-[#151c29]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}


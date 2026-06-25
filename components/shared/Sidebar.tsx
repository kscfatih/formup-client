'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Home, Calendar, User, Menu, Building2, Users, GraduationCap, Package, UtensilsCrossed, Dumbbell, Megaphone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { salonApi } from '@/lib/api';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  roles: string[];
}

interface MenuItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  roles: string[];
}

export function Sidebar({ role }: { role: string | null }) {
  const pathname = usePathname();
  const router = useRouter();

  const baseRoutes: Record<string, string> = {
    salon_yoneticisi: '/manager',
    egitmen: '/trainer',
    ogrenci: '/student',
  };

  const baseRoute = role ? baseRoutes[role] : '';

  const navItems: NavItem[] = [
    {
      label: 'Ana Sayfa',
      icon: <Home className="h-5 w-5" />,
      href: `${baseRoute}/dashboard`,
      roles: ['salon_yoneticisi', 'egitmen', 'ogrenci'],
    },
    {
      label: 'Takvim',
      icon: <Calendar className="h-5 w-5" />,
      href: `${baseRoute}/classes`,
      roles: ['salon_yoneticisi', 'egitmen', 'ogrenci'],
    },
    {
      label: 'Profil',
      icon: <User className="h-5 w-5" />,
      href: `${baseRoute}/profile`,
      roles: ['salon_yoneticisi', 'egitmen', 'ogrenci'],
    },
  ];

  // Manager için özel menü öğeleri
  const { data: salons } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
    enabled: role === 'salon_yoneticisi',
  });

  const managerMenuItems: MenuItem[] = role === 'salon_yoneticisi' ? [
    ...(salons && salons.length > 1 ? [{
      label: 'Salonlar',
      icon: <Building2 className="h-5 w-5" />,
      href: '/manager/salons',
      roles: ['salon_yoneticisi'],
    }] : []),
    {
      label: 'Öğrenciler',
      icon: <Users className="h-5 w-5" />,
      href: '/manager/students',
      roles: ['salon_yoneticisi'],
    },
    {
      label: 'Eğitmenler',
      icon: <GraduationCap className="h-5 w-5" />,
      href: '/manager/trainers',
      roles: ['salon_yoneticisi'],
    },
    {
      label: 'Paketler',
      icon: <Package className="h-5 w-5" />,
      href: '/manager/packages',
      roles: ['salon_yoneticisi'],
    },
    {
      label: 'Duyuru Gönder',
      icon: <Megaphone className="h-5 w-5" />,
      href: '/manager/announcements',
      roles: ['salon_yoneticisi'],
    },
  ] : [];

  // Trainer için özel menü öğeleri
  const trainerMenuItems: MenuItem[] = role === 'egitmen' ? [
    {
      label: 'Öğrencilerim',
      icon: <Users className="h-5 w-5" />,
      href: '/trainer/students',
      roles: ['egitmen'],
    },
  ] : [];

  // Student için özel menü öğeleri
  const studentMenuItems: MenuItem[] = role === 'ogrenci' ? [
    {
      label: 'Antrenmanım',
      icon: <Dumbbell className="h-5 w-5" />,
      href: '/student/workout',
      roles: ['ogrenci'],
    },
    {
      label: 'Yemeklerim',
      icon: <UtensilsCrossed className="h-5 w-5" />,
      href: '/student/meals',
      roles: ['ogrenci'],
    },
  ] : [];

  const filteredNavItems = navItems.filter((item) => 
    role && item.roles.includes(role)
  );

  const filteredMenuItems = managerMenuItems.filter((item) => 
    role && item.roles.includes(role)
  );

  const filteredTrainerMenuItems = trainerMenuItems.filter((item) => 
    role && item.roles.includes(role)
  );

  const filteredStudentMenuItems = studentMenuItems.filter((item) => 
    role && item.roles.includes(role)
  );

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:border-r md:border-border/40 md:bg-background/95 md:backdrop-blur md:supports-[backdrop-filter]:md:bg-background/60 md:h-full">
      <div className="flex flex-col h-full p-4 space-y-6 overflow-y-auto">
        {/* Ana Navigasyon */}
        <nav className="space-y-1">
          {filteredNavItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            
            return (
              <button
                key={item.href}
                onClick={() => role && item.href.startsWith('/') && router.push(item.href)}
                className={cn(
                  'w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-left',
                  isActive
                    ? 'bg-primary/20 text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {item.icon}
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Manager için özel menü */}
        {filteredMenuItems.length > 0 && (
          <>
            <div className="border-t border-border/40 pt-4">
              <div className="px-4 mb-2">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Yönetim
                </h3>
              </div>
              <nav className="space-y-1">
                {filteredMenuItems.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  
                  return (
                    <button
                      key={item.href}
                      onClick={() => role && item.href.startsWith('/') && router.push(item.href)}
                      className={cn(
                        'w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-left',
                        isActive
                          ? 'bg-primary/20 text-primary font-medium'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      )}
                    >
                      {item.icon}
                      <span className="text-sm">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </>
        )}

        {/* Trainer için özel menü */}
        {filteredTrainerMenuItems.length > 0 && (
          <>
            <div className="border-t border-border/40 pt-4">
              <div className="px-4 mb-2">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Eğitmen
                </h3>
              </div>
              <nav className="space-y-1">
                {filteredTrainerMenuItems.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  
                  return (
                    <button
                      key={item.href}
                      onClick={() => role && item.href.startsWith('/') && router.push(item.href)}
                      className={cn(
                        'w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-left',
                        isActive
                          ? 'bg-primary/20 text-primary font-medium'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      )}
                    >
                      {item.icon}
                      <span className="text-sm">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </>
        )}

        {/* Student için özel menü */}
        {filteredStudentMenuItems.length > 0 && (
          <>
            <div className="border-t border-border/40 pt-4">
              <div className="px-4 mb-2">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Öğrenci
                </h3>
              </div>
              <nav className="space-y-1">
                {filteredStudentMenuItems.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  
                  return (
                    <button
                      key={item.href}
                      onClick={() => role && item.href.startsWith('/') && router.push(item.href)}
                      className={cn(
                        'w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-left',
                        isActive
                          ? 'bg-primary/20 text-primary font-medium'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      )}
                    >
                      {item.icon}
                      <span className="text-sm">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </>
        )}

        {/* Menü butonu (mobil menü sayfasına yönlendirir) */}
        <div className="mt-auto pt-4 border-t border-border/40">
          <button
            onClick={() => role && router.push(`${baseRoute}/menu`)}
            className={cn(
              'w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-left',
              pathname === `${baseRoute}/menu`
                ? 'bg-primary/20 text-primary font-medium'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            <Menu className="h-5 w-5" />
            <span className="text-sm">Menü</span>
          </button>
        </div>
      </div>
    </aside>
  );
}


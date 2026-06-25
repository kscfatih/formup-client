'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Home, Calendar, User, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  roles: string[];
}

export function BottomNav({ role }: { role: string | null }) {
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
    {
      label: 'Menü',
      icon: <Menu className="h-5 w-5" />,
      href: `${baseRoute}/menu`,
      roles: ['salon_yoneticisi', 'egitmen', 'ogrenci'],
    },
  ];

  const filteredItems = navItems.filter((item) => 
    role && item.roles.includes(role)
  );

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:hidden">
      <div className="grid grid-cols-4 gap-1 p-2">
        {filteredItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          
            return (
            <button
              key={item.href}
              onClick={() => role && item.href.startsWith('/') && router.push(item.href)}
              className={cn(
                'flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all',
                isActive
                  ? 'bg-primary/20 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              {item.icon}
              <span className="text-xs font-medium mt-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}



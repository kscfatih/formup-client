'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { salonApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Building2, 
  Users, 
  GraduationCap, 
  Package, 
  Calendar,
  Megaphone,
  ArrowRight 
} from 'lucide-react';

export default function ManagerMenuPage() {
  const router = useRouter();

  const { data: salons } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const menuItems = [
    ...(salons && salons.length > 1 ? [{
      title: 'Salonlar',
      description: 'Salon bilgilerini yönetin',
      icon: Building2,
      href: '/manager/salons',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    }] : []),
    {
      title: 'Öğrenciler',
      description: 'Öğrenci kayıtlarını yönetin',
      icon: Users,
      href: '/manager/students',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Eğitmenler',
      description: 'Eğitmen bilgilerini yönetin',
      icon: GraduationCap,
      href: '/manager/trainers',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    {
      title: 'Üyelik Paketleri',
      description: 'Paket fiyatlarını ve sürelerini yönetin',
      icon: Package,
      href: '/manager/packages',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Ders Takvimi',
      description: 'Ders programını görüntüleyin ve yönetin',
      icon: Calendar,
      href: '/manager/classes',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Duyuru Gönder',
      description: 'Eğitmen ve üyelere bildirim gönderin',
      icon: Megaphone,
      href: '/manager/announcements',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Menü</h1>
        <p className="text-muted-foreground">Yönetim paneline hızlı erişim</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card 
              key={item.href}
              className="border-border/50 hover:border-primary/50 transition-colors cursor-pointer group"
              onClick={() => router.push(item.href)}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-lg ${item.bgColor}`}>
                    <Icon className={`h-6 w-6 ${item.color}`} />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
                <CardTitle className="mt-4">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}


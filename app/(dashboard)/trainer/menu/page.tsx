'use client';

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, 
  Calendar,
  ArrowRight 
} from 'lucide-react';

export default function TrainerMenuPage() {
  const router = useRouter();

  const menuItems = [
    {
      title: 'Öğrencilerim',
      description: 'Öğrencilerinizi görüntüleyin ve beslenme programlarını yönetin',
      icon: Users,
      href: '/trainer/students',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Ders Takvimi',
      description: 'Ders programını görüntüleyin ve yönetin',
      icon: Calendar,
      href: '/trainer/classes',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
  ];

  return (
    <div className="space-y-6 pb-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Menü</h1>
        <p className="text-muted-foreground">Hızlı erişim menüsü</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.title}
              className="border-border/50 hover:border-primary/30 transition-colors cursor-pointer group"
              onClick={() => router.push(item.href)}
            >
              <CardHeader>
                <div className={`p-3 rounded-lg ${item.bgColor} w-fit mb-2`}>
                  <Icon className={`h-6 w-6 ${item.color}`} />
                </div>
                <CardTitle>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                <div className="flex items-center text-sm font-medium text-primary group-hover:translate-x-1 transition-transform">
                  Git
                  <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}





'use client';

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Dumbbell, 
  UtensilsCrossed, 
  Calendar,
  ArrowRight
} from 'lucide-react';

export default function StudentMenuPage() {
  const router = useRouter();

  const menuItems = [
    {
      title: 'Antrenman Programım',
      description: 'Egzersiz planınızı görüntüleyin ve tamamlayın',
      icon: Dumbbell,
      href: '/student/workout',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Yemek Tarifleri',
      description: 'Sağlıklı tarifler keşfedin',
      icon: UtensilsCrossed,
      href: '/student/food',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Yemek Kayıtlarım',
      description: 'Günlük yemek takibinizi yönetin',
      icon: UtensilsCrossed,
      href: '/student/meals',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    {
      title: 'Ders Takvimim',
      description: 'Ders programınızı görüntüleyin',
      icon: Calendar,
      href: '/student/classes',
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

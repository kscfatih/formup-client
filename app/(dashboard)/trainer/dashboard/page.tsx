'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { classApi, studentApi, getEffectiveClassStart } from '@/lib/api';
import { useAuthStore } from '@/lib/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ScheduleCalendar } from '@/components/shared/calendar/ScheduleCalendarLazy';
import { Calendar, Users, CheckCircle } from 'lucide-react';

export default function TrainerDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  const { data: classes, isLoading: classesLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: classApi.getAll,
  });

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['students'],
    queryFn: studentApi.getAll,
  });

  const todayClasses = classes?.filter(c => {
    const classDate = getEffectiveClassStart(c);
    const today = new Date();
    return classDate.toDateString() === today.toDateString();
  });

  const stats = [
    {
      title: 'Bugünkü Dersler',
      value: todayClasses?.length || 0,
      icon: Calendar,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Öğrenciler',
      value: students?.length || 0,
      icon: Users,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Tamamlanan Dersler',
      value: classes?.filter(c => c.yapilma_durumu).length || 0,
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
  ];

  if (classesLoading || studentsLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Eğitmen Paneli</h1>
        <p className="text-muted-foreground">Hoşgeldin, {user?.profile?.ad}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ScheduleCalendar 
        canCreate={true} 
        canEdit={true}
        onSlotClick={(slotInfo) => {
          // Slot'a tıklandığında yeni ders oluşturma sayfasına yönlendir
          const startDate = slotInfo.start.toISOString();
          router.push(`/trainer/classes/new?start=${encodeURIComponent(startDate)}`);
        }}
      />

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Bugünün Dersleri</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {todayClasses && todayClasses.length > 0 ? (
              todayClasses.map((classItem) => (
                <div
                  key={classItem.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div>
                    <p className="font-medium">{classItem.adi}</p>
                    <p className="text-sm text-muted-foreground">
                      {getEffectiveClassStart(classItem).toLocaleTimeString('tr-TR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {classItem.ogrenciler_list.length} öğrenci
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-4">Bugün ders yok</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}



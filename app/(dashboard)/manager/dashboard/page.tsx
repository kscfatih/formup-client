'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { salonApi, studentApi, trainerApi, classApi, getEffectiveClassStart } from '@/lib/api';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ScheduleCalendar } from '@/components/shared/calendar/ScheduleCalendarLazy';
import { Users, GraduationCap, Building2, Calendar, Package, ArrowRight } from 'lucide-react';

export default function ManagerDashboard() {
  const router = useRouter();
  const { data: salons, isLoading: salonsLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['students'],
    queryFn: studentApi.getAll,
  });

  const { data: trainers, isLoading: trainersLoading } = useQuery({
    queryKey: ['trainers'],
    queryFn: trainerApi.getAll,
  });

  const { data: classes, isLoading: classesLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: classApi.getAll,
  });

  const stats = [
    {
      title: 'Toplam Salon',
      value: salons?.length || 0,
      icon: Building2,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Toplam Öğrenci',
      value: students?.length || 0,
      icon: Users,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
    {
      title: 'Toplam Eğitmen',
      value: trainers?.length || 0,
      icon: GraduationCap,
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    {
      title: 'Bugünkü Dersler',
      value: classes?.filter(c => {
        const classDate = getEffectiveClassStart(c);
        const today = new Date();
        return classDate.getDate() === today.getDate() &&
          classDate.getMonth() === today.getMonth() &&
          classDate.getFullYear() === today.getFullYear();
      }).length || 0,
      icon: Calendar,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
  ];

  // Sort and filter upcoming classes
  const upcomingClasses = classes
    ?.filter(c => getEffectiveClassStart(c) >= new Date())
    .sort((a, b) => getEffectiveClassStart(a).getTime() - getEffectiveClassStart(b).getTime()) || [];

  if (salonsLoading || studentsLoading || trainersLoading || classesLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Yönetici Paneli</h1>
        <p className="text-muted-foreground">Salon yönetimi ve genel bakış</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-border/50 hover:border-primary/50 transition-colors">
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
          // Use local format to prevent UTC shift (28th -> 27th)
          const startDate = format(slotInfo.start, "yyyy-MM-dd'T'HH:mm:ss");
          router.push(`/manager/classes/new?start=${encodeURIComponent(startDate)}`);
        }}
      />

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Yaklaşan Dersler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {upcomingClasses.slice(0, 5).map((classItem) => (
              <div
                key={classItem.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div>
                  <p className="font-medium">{classItem.adi}</p>
                  <p className="text-sm text-muted-foreground">
                    {classItem.egitmen_adi} • {getEffectiveClassStart(classItem).toLocaleString('tr-TR')}
                  </p>
                </div>
                <div className="text-sm text-muted-foreground">
                  {classItem.sure} dk
                </div>
              </div>
            ))}
            {upcomingClasses.length === 0 && (
              <p className="text-center text-muted-foreground py-4">Yaklaşan ders yok</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Hızlı Erişim</CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`grid gap-3 ${salons && salons.length > 1 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
            {salons && salons.length > 1 && (
              <Button
                onClick={() => router.push('/manager/salons')}
                variant="outline"
                className="h-20 flex flex-col items-center justify-center space-y-2 border-primary/30 hover:border-primary hover:bg-primary/10"
              >
                <Building2 className="h-6 w-6 text-primary" />
                <span>Salonlar</span>
              </Button>
            )}
            <Button
              onClick={() => router.push('/manager/students')}
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2 border-primary/30 hover:border-primary hover:bg-primary/10"
            >
              <Users className="h-6 w-6 text-primary" />
              <span>Öğrenciler</span>
            </Button>
            <Button
              onClick={() => router.push('/manager/trainers')}
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2 border-primary/30 hover:border-primary hover:bg-primary/10"
            >
              <GraduationCap className="h-6 w-6 text-primary" />
              <span>Eğitmenler</span>
            </Button>
            <Button
              onClick={() => router.push('/manager/packages')}
              variant="outline"
              className="h-20 flex flex-col items-center justify-center space-y-2 border-primary/30 hover:border-primary hover:bg-primary/10"
            >
              <Package className="h-6 w-6 text-primary" />
              <span>Paketler</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}



'use client';

import { useQuery } from '@tanstack/react-query';
import { classApi, workoutApi, notificationsApi, mealsApi, studentApi, getEffectiveClassStart } from '@/lib/api';
import { useAuthStore } from '@/lib/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ScheduleCalendar } from '@/components/shared/calendar/ScheduleCalendarLazy';
import { AICoachChatbot } from '@/components/student/AICoachChatbot';
import { Calendar, Dumbbell, Trophy, ArrowRight, Bell, UtensilsCrossed } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  const { data: classes, isLoading: classesLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: classApi.getAll,
  });

  const { data: exercises, isLoading: exercisesLoading } = useQuery({
    queryKey: ['student-exercises'],
    queryFn: workoutApi.getStudentExercises,
  });

  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.getAll,
  });



  const { data: meals } = useQuery({
    queryKey: ['meals'],
    queryFn: mealsApi.getAll,
  });

  const { data: physicalMeasurements } = useQuery({
    queryKey: ['student-measurements'],
    queryFn: studentApi.getMeasurements,
    enabled: !!user?.profile?.id,
  });

  // En son fiziksel ölçümü al
  const latestPhysical = physicalMeasurements
    ?.sort((a, b) => new Date(b.olcum_tarihi).getTime() - new Date(a.olcum_tarihi).getTime())[0];

  const upcomingClass = classes
    ?.filter(c => getEffectiveClassStart(c) > new Date())
    .sort((a, b) => getEffectiveClassStart(a).getTime() - getEffectiveClassStart(b).getTime())[0];

  const pendingExercises = exercises?.filter(e => !e.tamamlanma_durumu).length || 0;
  const completedExercises = exercises?.filter(e => e.tamamlanma_durumu).length || 0;
  const totalClasses = classes?.length || 0;

  // Öğrenci görebilir bildirimler (ogrenci_gorebilsin=true ve yayinlanma_durumu=true)
  const visibleNotifications = notifications?.filter(n => n.ogrenci_gorebilsin && n.yayinlanma_durumu) || [];
  const recentNotifications = visibleNotifications.slice(0, 3);



  const stats = [
    {
      title: 'Bekleyen Egzersiz',
      value: pendingExercises,
      icon: Dumbbell,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Tamamlanan',
      value: completedExercises,
      icon: Trophy,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Toplam Ders',
      value: totalClasses,
      icon: Calendar,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },

  ];

  if (classesLoading || exercisesLoading || notificationsLoading) {
    return <LoadingSpinner />;
  }

  // Chatbot için öğrenci verilerini hazırla
  const studentContext = {
    profile: user?.profile,
    physical: latestPhysical ? {
      boy: latestPhysical.boy,
      kilo: latestPhysical.kilo,
      kol: latestPhysical.kol,
      omuz: latestPhysical.omuz,
      gogus: latestPhysical.gogus,
      basen: latestPhysical.basen,
      bacak: latestPhysical.bacak,
      olcum_tarihi: latestPhysical.olcum_tarihi,
    } : undefined,
    exercises: exercises?.map(ex => ({
      hareket_adi: ex.hareket_adi,
      tekrar_miktari: ex.tekrar_miktari,
      set_miktarı: ex.set_miktarı,
      dinlenme_süresi: ex.dinlenme_süresi,
      tamamlanma_durumu: ex.tamamlanma_durumu,
      program_adi: ex.program_adi,
      hafta: ex.hafta,
      gun_adi: ex.gun_adi,
    })),

    meals: meals?.map(m => ({
      yemek_adi: m.yemek_adi,
      miktar: m.miktar,
      yeme_sekli: m.yeme_sekli,
      tuketildi_mi: m.tuketildi_mi,
      created_date: m.created_date,
      beslenme_programi_adi: m.beslenme_programi_adi,
      gun_adi: m.gun_adi,
      hafta: m.hafta,
      ogun_slot_display: m.ogun_slot_display,
      ogun_etiket: m.ogun_etiket,
    })),
    classes: classes?.map(c => ({
      adi: c.adi,
      egitmen_adi: c.egitmen_adi,
      tarih: c.sonraki_tarih || c.tarih,
      sure: c.sure,
      yapilma_durumu: c.yapilma_durumu,
      dongusel: c.dongusel,
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Hoşgeldin!</h1>
        <p className="text-muted-foreground">{user?.profile?.ad} {user?.profile?.soyad}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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

      <div className="grid gap-4 md:grid-cols-2">
        {upcomingClass && (
          <Card className="border-primary/50 bg-gradient-to-br from-primary/10 to-transparent">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5 text-primary" />
                Bir Sonraki Ders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold">{upcomingClass.adi}</h3>
                <p className="text-muted-foreground">{upcomingClass.egitmen_adi}</p>
                <p className="text-sm text-primary font-medium">
                  {getEffectiveClassStart(upcomingClass).toLocaleString('tr-TR')}
                </p>
              </div>
            </CardContent>
          </Card>
        )}


      </div>

      {recentNotifications.length > 0 && (
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="mr-2 h-5 w-5 text-primary" />
              Bildirimler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentNotifications.map((notification) => (
                <div key={notification.id} className="p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <h4 className="font-semibold text-sm mb-1">{notification.bildirim_baslik}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {notification.bildirim_icerik}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(notification.gönderim_tarihi).toLocaleDateString('tr-TR')}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <ScheduleCalendar canCreate={false} canEdit={false} />

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Hızlı Erişim</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Button
            onClick={() => router.push('/student/workout')}
            className="h-20 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <Dumbbell className="h-6 w-6" />
              <span>Antrenmanım</span>
            </div>
          </Button>
          <Button
            onClick={() => router.push('/student/food')}
            variant="outline"
            className="h-20 border-primary/30"
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <ArrowRight className="h-6 w-6" />
              <span>Yemek Tarifleri</span>
            </div>
          </Button>
          <Button
            onClick={() => router.push('/student/meals')}
            variant="outline"
            className="h-20 border-primary/30"
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <UtensilsCrossed className="h-6 w-6" />
              <span>Yemeklerim</span>
            </div>
          </Button>
        </CardContent>
      </Card>

      {/* AI Coach Chatbot */}
      <AICoachChatbot studentContext={studentContext} />
    </div>
  );
}

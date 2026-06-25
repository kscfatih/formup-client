'use client';

import { useQuery } from '@tanstack/react-query';
import { classApi, getEffectiveClassStart } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { ScheduleCalendar } from '@/components/shared/calendar/ScheduleCalendarLazy';
import { Calendar, Clock, List } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function StudentClassesPage() {
  const { data: classes, isLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: classApi.getAll,
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Derslerim</h1>
        <p className="text-muted-foreground">{classes?.length || 0} ders</p>
      </div>

      {!classes || classes.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Henüz ders yok"
          description="Ders programınız eğitmeniniz tarafından oluşturulacak"
        />
      ) : (
        <Tabs defaultValue="list" className="space-y-4">
          <TabsList>
            <TabsTrigger value="list">
              <List className="h-4 w-4 mr-2" />
              Liste
            </TabsTrigger>
            <TabsTrigger value="calendar">
              <Calendar className="h-4 w-4 mr-2" />
              Takvim
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="space-y-4">
            <div className="space-y-4">
              {classes.map((classItem) => {
                const nextStart = getEffectiveClassStart(classItem);
                return (
                <Card key={classItem.id} className="border-border/50">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <h3 className="font-semibold text-lg">{classItem.adi}</h3>
                        <p className="text-sm text-muted-foreground">{classItem.egitmen_adi}</p>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {nextStart.toLocaleDateString('tr-TR')}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {nextStart.toLocaleTimeString('tr-TR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col space-y-2 items-end">
                        {classItem.dongusel && (
                          <Badge variant="outline" className="text-xs">Haftalık</Badge>
                        )}
                        {classItem.yapilma_durumu && (
                          <Badge className="bg-green-500/20 text-green-500">Tamamlandı</Badge>
                        )}
                        {classItem.iptal_durumu && (
                          <Badge className="bg-destructive/20 text-destructive">İptal</Badge>
                        )}
                        {!classItem.yapilma_durumu && !classItem.iptal_durumu && (
                          <Badge className="bg-primary/20 text-primary">Aktif</Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );})}
            </div>
          </TabsContent>

          <TabsContent value="calendar">
            <ScheduleCalendar canCreate={false} canEdit={false} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

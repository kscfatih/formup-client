'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { classApi, getEffectiveClassStart } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Calendar, Plus, Clock, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function ClassesPage() {
  const router = useRouter();
  const { data: classes, isLoading } = useQuery({
    queryKey: ['classes'],
    queryFn: classApi.getAll,
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dersler</h1>
          <p className="text-muted-foreground">{classes?.length || 0} ders</p>
        </div>
        <Button 
          className="bg-primary hover:bg-primary/90"
          onClick={() => router.push('/manager/classes/new')}
        >
          <Plus className="mr-2 h-4 w-4" />
          Yeni Ders
        </Button>
      </div>

      {!classes || classes.length === 0 ? (
        <EmptyState icon={Calendar} title="Henüz ders yok" description="İlk dersi oluşturun" />
      ) : (
        <div className="space-y-4">
          {classes.map((classItem) => {
            const nextStart = getEffectiveClassStart(classItem);
            return (
            <Card key={classItem.id} className="border-border/50 hover:border-primary/30 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <h3 className="font-semibold text-lg">{classItem.adi}</h3>
                    <p className="text-sm text-muted-foreground">{classItem.egitmen_adi}</p>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {nextStart.toLocaleString('tr-TR')}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {classItem.sure} dk
                      </div>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {classItem.ogrenciler_list.length}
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
      )}
    </div>
  );
}



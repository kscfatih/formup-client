'use client';

import { useRouter } from 'next/navigation';
import { ScheduleCalendar } from '@/components/shared/calendar/ScheduleCalendarLazy';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function TrainerClassesPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Ders Takvimi</h1>
          <p className="text-muted-foreground">Derslerinizi görüntüleyin ve yönetin</p>
        </div>
        <Button
          className="bg-primary hover:bg-primary/90 shrink-0"
          onClick={() => router.push('/trainer/classes/new')}
        >
          <Plus className="h-4 w-4 mr-2" />
          Ders Ekle
        </Button>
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
    </div>
  );
}


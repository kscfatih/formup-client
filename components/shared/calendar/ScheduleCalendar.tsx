'use client';

import { useState, useMemo, useCallback } from 'react';
import { Calendar, momentLocalizer, Event as RBCEvent } from 'react-big-calendar';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { classApi } from '@/lib/api';
import { DersTakvimi } from '@/lib/types/api';
import { EventDetailDialog } from './EventDetailDialog';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar-custom.css';

import moment from 'moment';
import 'moment/locale/tr';

// Moment localizer (react-big-calendar için)
const localizer = momentLocalizer(moment);
moment.locale('tr');

interface CalendarEvent extends RBCEvent {
  id: number;
  resource: DersTakvimi;
}

interface ScheduleCalendarProps {
  canCreate?: boolean; // Yeni ders ekleme yetkisi (Eğitmen ve Manager için)
  canEdit?: boolean; // Ders düzenleme yetkisi
  onEventClick?: (event: DersTakvimi) => void;
  onSlotClick?: (slotInfo: { start: Date; end: Date }) => void;
}

export function ScheduleCalendar({
  canCreate = false,
  canEdit = false,
  onEventClick,
  onSlotClick,
}: ScheduleCalendarProps) {
  const [selectedEvent, setSelectedEvent] = useState<DersTakvimi | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: events, isLoading } = useQuery({
    queryKey: ['calendar-events'],
    queryFn: classApi.getCalendarEvents,
  });

  const markCompletedMutation = useMutation({
    mutationFn: (id: number) => classApi.markCompleted(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      toast.success('Ders tamamlandı olarak işaretlendi');
    },
    onError: () => {
      toast.error('Ders durumu güncellenemedi');
    },
  });

  const markCancelledMutation = useMutation({
    mutationFn: (id: number) => classApi.markCancelled(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      toast.success('Ders iptal edildi');
    },
    onError: () => {
      toast.error('Ders durumu güncellenemedi');
    },
  });

  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event.resource);
    setIsDetailDialogOpen(true);
    if (onEventClick) {
      onEventClick(event.resource);
    }
  }, [onEventClick]);

  const handleSelectSlot = useCallback((slotInfo: { start: Date; end: Date; action: 'select' | 'click' | 'doubleClick' }) => {
    if (canCreate && onSlotClick) {
      // Use socket local time instead of UTC to prevent day shifting
      // moment(date).format() retains the local time
      // toISOString() converts to UTC which causes day shift (28th -> 27th at 21:00 UTC)
      onSlotClick({ start: slotInfo.start, end: slotInfo.end });
    }
  }, [canCreate, onSlotClick]);

  // Event renklerini belirle
  const eventStyleGetter = useCallback((event: CalendarEvent) => {
    const classData = event.resource;
    let className = 'rbc-event-custom ';
    let backgroundColor = '';
    let borderColor = '';
    let color = 'white';
    let opacity = 1;

    const now = new Date();
    // Takvim satırındaki gerçek aralığa göre (tekrarlayan haftalık dilimler dahil)
    const eventEnd = (event as CalendarEvent).end ?? (event as CalendarEvent).start;
    const isPast = eventEnd != null && eventEnd < now;

    if (classData.yapilma_durumu) {
      // Yeşil - Tamamlandı
      backgroundColor = 'rgb(34, 197, 94)'; // green-500
      borderColor = 'rgb(22, 163, 74)'; // green-600
      className += 'rbc-event-completed';
    } else if (classData.iptal_durumu) {
      // Kırmızı - İptal
      backgroundColor = 'rgb(239, 68, 68)'; // red-500
      borderColor = 'rgb(220, 38, 38)'; // red-600
      className += 'rbc-event-cancelled';
    } else {
      // Mavi/Primary - Bekliyor
      if (isPast) {
        // Geçmiş ve yapılmamış dersler için soluk görünüm
        backgroundColor = 'hsl(var(--muted))';
        borderColor = 'hsl(var(--muted-foreground))';
        color = 'hsl(var(--muted-foreground))';
        opacity = 0.7;
        className += 'rbc-event-expired';
      } else {
        backgroundColor = 'hsl(var(--primary))';
        borderColor = 'hsl(var(--primary))';
        className += 'rbc-event-pending';
      }
    }

    return {
      className,
      style: {
        backgroundColor,
        borderColor,
        color,
        opacity,
        border: `1px solid ${borderColor}`,
        borderRadius: '6px',
        padding: '2px 4px',
        fontSize: '0.875rem',
        fontWeight: '500',
      },
    };
  }, []);

  const formats = useMemo(() => ({
    dayFormat: 'dd MMMM',
    dayHeaderFormat: (date: Date) => format(date, 'EEEE, dd MMMM', { locale: tr }),
    dayRangeHeaderFormat: ({ start, end }: { start: Date; end: Date }) =>
      `${format(start, 'dd MMMM', { locale: tr })} - ${format(end, 'dd MMMM', { locale: tr })}`,
    eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) =>
      `${format(start, 'HH:mm', { locale: tr })} - ${format(end, 'HH:mm', { locale: tr })}`,
    monthHeaderFormat: (date: Date) => format(date, 'MMMM yyyy', { locale: tr }),
    timeGutterFormat: (date: Date) => format(date, 'HH:mm', { locale: tr }),
  }), []);

  if (isLoading) {
    return (
      <Card className="border-border/50 p-8">
        <LoadingSpinner />
      </Card>
    );
  }

  return (
    <>
      <Card className="border-border/50 overflow-hidden bg-background">
        <CardHeader className="border-b border-border">
          <CardTitle>Ders Takvimi</CardTitle>
        </CardHeader>
        <CardContent className="p-3 md:p-6">
          <div className="rbc-calendar-wrapper rbc-calendar-container" style={{ height: '600px' }}>
            <Calendar
              localizer={localizer}
              events={events || []}
              startAccessor="start"
              endAccessor="end"
              style={{ height: '600px', minHeight: '600px' }}
              onSelectEvent={handleSelectEvent}
              onSelectSlot={canCreate ? handleSelectSlot : undefined}
              selectable={canCreate}
              eventPropGetter={eventStyleGetter}
              formats={formats}
              messages={{
                next: 'Sonraki',
                previous: 'Önceki',
                today: 'Bugün',
                month: 'Ay',
                week: 'Hafta',
                day: 'Gün',
                agenda: 'Ajanda',
                date: 'Tarih',
                time: 'Saat',
                event: 'Etkinlik',
                noEventsInRange: 'Bu aralıkta etkinlik yok',
                showMore: (total: number) => `+${total} daha fazla`,
              }}
              culture="tr"
              defaultView="month"
              views={['month', 'week', 'day', 'agenda']}
            />
          </div>
        </CardContent>
      </Card>

      <EventDetailDialog
        open={isDetailDialogOpen}
        onOpenChange={setIsDetailDialogOpen}
        event={selectedEvent}
        canEdit={canEdit}
        onMarkCompleted={(id) => markCompletedMutation.mutate(id)}
        onMarkCancelled={(id) => markCancelledMutation.mutate(id)}
      />
    </>
  );
}


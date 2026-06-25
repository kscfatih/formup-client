'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DersTakvimi } from '@/lib/types/api';
import { Clock, User, Users, CheckCircle, XCircle, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { parseApiDate } from '@/lib/api';

interface EventDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: DersTakvimi | null;
  onMarkCompleted?: (id: number) => void;
  onMarkCancelled?: (id: number) => void;
  canEdit?: boolean; // Eğitmen ve Manager için true
}

export function EventDetailDialog({
  open,
  onOpenChange,
  event,
  onMarkCompleted,
  onMarkCancelled,
  canEdit = false,
}: EventDetailDialogProps) {
  if (!event) return null;

  const eventDate = parseApiDate(event.sonraki_tarih || event.tarih);
  const eventEnd = new Date(eventDate.getTime() + event.sure * 60 * 1000);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {event.adi}
            {event.yapilma_durumu && (
              <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                <CheckCircle className="h-3 w-3 mr-1" />
                Tamamlandı
              </Badge>
            )}
            {event.iptal_durumu && (
              <Badge variant="destructive">
                <XCircle className="h-3 w-3 mr-1" />
                İptal Edildi
              </Badge>
            )}
            {!event.yapilma_durumu && !event.iptal_durumu && (
              <Badge variant="secondary">
                Bekliyor
              </Badge>
            )}
            {event.dongusel && (
              <Badge variant="outline" className="text-xs">
                Haftalık tekrar
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>Ders detayları</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">Tarih ve Saat</p>
                <p className="text-sm text-muted-foreground">
                  {format(eventDate, 'dd MMMM yyyy, EEEE', { locale: tr })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {format(eventDate, 'HH:mm', { locale: tr })} - {format(eventEnd, 'HH:mm', { locale: tr })}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">Süre</p>
                <p className="text-sm text-muted-foreground">{event.sure} dakika</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium">Eğitmen</p>
                <p className="text-sm text-muted-foreground">{event.egitmen_adi}</p>
              </div>
            </div>

            {event.ogrenciler_list && event.ogrenciler_list.length > 0 && (
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Öğrenciler ({event.ogrenciler_list.length})</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {event.ogrenciler_list.map((student, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {student}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {canEdit && !event.yapilma_durumu && !event.iptal_durumu && (
            <div className="flex gap-2 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => {
                  if (onMarkCompleted) {
                    onMarkCompleted(event.id);
                  }
                  onOpenChange(false);
                }}
                className="flex-1"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Tamamlandı İşaretle
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (onMarkCancelled) {
                    onMarkCancelled(event.id);
                  }
                  onOpenChange(false);
                }}
                className="flex-1"
              >
                <XCircle className="h-4 w-4 mr-2" />
                İptal Et
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}





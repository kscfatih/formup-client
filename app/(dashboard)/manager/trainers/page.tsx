'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { trainerApi } from '@/lib/api';
import { useManagerStore } from '@/lib/store/managerStore';
import { SalonFilter } from '@/components/manager/SalonFilter';
import { DeleteConfirmDialog } from '@/components/manager/DeleteConfirmDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { GraduationCap, Plus, Pencil, Trash2, Mail, Award } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';

const egitimAlaniLabels: Record<string, string> = {
  yakin_dovus: 'Yakın Dövüş',
  fitness: 'Fitness',
  reformer: 'Reformer',
  gymnastic: 'Gymnastic',
};

export default function TrainersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { selectedSalonId } = useManagerStore();
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: trainers, isLoading } = useQuery({
    queryKey: ['trainers'],
    queryFn: trainerApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => trainerApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      toast.success('Eğitmen başarıyla silindi');
      setDeleteId(null);
    },
    onError: () => {
      toast.error('Eğitmen silinemedi');
    },
  });

  const filteredTrainers = useMemo(() => {
    if (!trainers) return [];
    if (!selectedSalonId) return trainers;
    return trainers.filter((trainer) => trainer.salon === selectedSalonId);
  }, [trainers, selectedSalonId]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Eğitmenler</h1>
          <p className="text-muted-foreground">{filteredTrainers.length} eğitmen</p>
        </div>
        <Button 
          className="bg-primary hover:bg-primary/90"
          onClick={() => router.push('/manager/trainers/new')}
        >
          <Plus className="mr-2 h-4 w-4" />
          Yeni Eğitmen
        </Button>
      </div>

      <SalonFilter />

      {filteredTrainers.length === 0 ? (
        <EmptyState 
          icon={GraduationCap} 
          title="Henüz eğitmen yok" 
          description={selectedSalonId ? "Bu salon için eğitmen ekleyin" : "İlk eğitmeni ekleyin"}
          actionLabel="Yeni Eğitmen Ekle"
          onAction={() => router.push('/manager/trainers/new')}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTrainers.map((trainer) => (
            <Card key={trainer.id} className="border-border/50 hover:border-primary/30 transition-colors group">
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-16 w-16 border-2 border-primary">
                      <AvatarImage src={trainer.resim} />
                      <AvatarFallback className="bg-primary/20 text-primary text-lg">
                        {trainer.user_info.first_name[0]}{trainer.user_info.last_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-lg">
                        {trainer.user_info.first_name} {trainer.user_info.last_name}
                      </h3>
                      <p className="text-sm text-muted-foreground capitalize flex items-center gap-1">
                        <Award className="h-3 w-3" />
                        {egitimAlaniLabels[trainer.egitim_alani] || trainer.egitim_alani}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => router.push(`/manager/trainers/${trainer.id}/edit`)}
                      className="h-8 w-8"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteId(trainer.id)}
                      className="h-8 w-8 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">{trainer.user_info.email}</span>
                </div>

                {trainer.oz_gecmis && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {trainer.oz_gecmis}
                  </p>
                )}

                <div className="pt-3 border-t border-border/50 space-y-2">
                  <div className="text-xs text-muted-foreground truncate">
                    {trainer.salon_adi}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full md:hidden"
                    onClick={() => router.push(`/manager/trainers/${trainer.id}/edit`)}
                  >
                    <Pencil className="mr-2 h-3 w-3" />
                    Düzenle
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <DeleteConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Eğitmeni Sil"
        description="Bu eğitmeni silmek istediğinize emin misiniz? Eğitmene ait tüm dersler ve antrenman planları da silinecektir. Bu işlem geri alınamaz."
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}



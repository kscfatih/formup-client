'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentApi } from '@/lib/api';
import { useManagerStore } from '@/lib/store/managerStore';
import { SalonFilter } from '@/components/manager/SalonFilter';
import { DeleteConfirmDialog } from '@/components/manager/DeleteConfirmDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Users, Plus, Pencil, Trash2, Mail, Calendar, Percent, Cake, Dumbbell, UtensilsCrossed } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function StudentsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { selectedSalonId } = useManagerStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: students, isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: studentApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => studentApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Öğrenci başarıyla silindi');
      setDeleteId(null);
    },
    onError: () => {
      toast.error('Öğrenci silinemedi');
    },
  });

  const filteredStudents = useMemo(() => {
    if (!students) return [];

    let filtered = students;

    // Salon filtresi
    if (selectedSalonId) {
      filtered = filtered.filter((student) => student.salon === selectedSalonId);
    }

    // Arama filtresi
    if (searchTerm) {
      filtered = filtered.filter(
        (student) =>
          student.user_info.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.user_info.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.user_info.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.user_info.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  }, [students, selectedSalonId, searchTerm]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Öğrenciler</h1>
          <p className="text-muted-foreground">{filteredStudents.length} kayıtlı öğrenci</p>
        </div>
        <Button
          className="bg-primary hover:bg-primary/90"
          onClick={() => router.push('/manager/students/new')}
        >
          <Plus className="mr-2 h-4 w-4" />
          Yeni Öğrenci
        </Button>
      </div>

      <SalonFilter />

      <Input
        placeholder="Öğrenci ara..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="max-w-md"
      />

      {filteredStudents.length === 0 ? (
        <EmptyState
          icon={Users}
          title={searchTerm ? 'Öğrenci bulunamadı' : 'Henüz öğrenci yok'}
          description={searchTerm ? 'Arama kriterlerinize uygun öğrenci bulunamadı' : 'İlk öğrenciyi ekleyerek başlayın'}
          actionLabel={!searchTerm ? 'Yeni Öğrenci Ekle' : undefined}
          onAction={!searchTerm ? () => router.push('/manager/students/new') : undefined}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredStudents.map((student) => (
            <Card key={student.id} className="border-border/50 hover:border-primary/30 transition-colors group">
              <CardContent className="pt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">
                    {student.user_info.first_name} {student.user_info.last_name}
                  </h3>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => router.push(`/manager/students/${student.id}/edit`)}
                      className="h-8 w-8"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteId(student.id)}
                      className="h-8 w-8 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <Mail className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{student.user_info.email}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Users className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{student.user_info.phone_number}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
                    Başlangıç: {format(new Date(student.baslangic_tarihi), 'dd MMM yyyy', { locale: tr })}
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Cake className="h-4 w-4 mr-2 flex-shrink-0" />
                    {format(new Date(student.dogum_tarihi), 'dd/MM/yyyy')}
                  </div>
                  {student.indirim > 0 && (
                    <div className="flex items-center text-primary">
                      <Percent className="h-4 w-4 mr-2 flex-shrink-0" />
                      %{student.indirim} indirim
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-border/50 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground truncate">{student.salon_adi}</span>
                    <span className="px-2 py-1 rounded bg-primary/20 text-primary whitespace-nowrap ml-2">
                      {student.paket_info}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full md:hidden"
                    onClick={() => router.push(`/manager/students/${student.id}/edit`)}
                  >
                    <Pencil className="mr-2 h-3 w-3" />
                    Düzenle
                  </Button>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/manager/students/${student.id}/workout`)}
                    >
                      <Dumbbell className="mr-2 h-3 w-3" />
                      Antrenman
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/manager/students/${student.id}/nutrition`)}
                    >
                      <UtensilsCrossed className="mr-2 h-3 w-3" />
                      Beslenme
                    </Button>
                  </div>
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
        title="Öğrenciyi Sil"
        description="Bu öğrenciyi silmek istediğinize emin misiniz? Öğrenciye ait tüm veriler (ölçümler, hedefler, yemekler, antrenman planları) silinecektir. Bu işlem geri alınamaz."
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}



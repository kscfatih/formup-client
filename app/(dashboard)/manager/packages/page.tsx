'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { packageApi } from '@/lib/api';
import { useManagerStore } from '@/lib/store/managerStore';
import { SalonFilter } from '@/components/manager/SalonFilter';
import { DeleteConfirmDialog } from '@/components/manager/DeleteConfirmDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Package, Plus, Pencil, Trash2, Calendar, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function PackagesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { selectedSalonId } = useManagerStore();
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: packages, isLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: packageApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => packageApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      toast.success('Paket başarıyla silindi');
      setDeleteId(null);
    },
    onError: () => {
      toast.error('Paket silinemedi');
    },
  });

  const filteredPackages = useMemo(() => {
    if (!packages) return [];
    if (!selectedSalonId) return packages;
    return packages.filter((pkg) => pkg.salon === selectedSalonId);
  }, [packages, selectedSalonId]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Üyelik Paketleri</h1>
          <p className="text-muted-foreground">{filteredPackages.length} paket</p>
        </div>
        <Button 
          className="bg-primary hover:bg-primary/90"
          onClick={() => router.push('/manager/packages/new')}
        >
          <Plus className="mr-2 h-4 w-4" />
          Yeni Paket
        </Button>
      </div>

      <SalonFilter />

      {filteredPackages.length === 0 ? (
        <EmptyState 
          icon={Package} 
          title="Henüz paket yok" 
          description={selectedSalonId ? "Bu salon için paket oluşturun" : "İlk paketi oluşturun"}
          actionLabel="Yeni Paket Ekle"
          onAction={() => router.push('/manager/packages/new')}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPackages.map((pkg) => (
            <Card key={pkg.id} className="border-border/50 hover:border-primary/30 transition-colors group">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="truncate">{pkg.salon_adi}</span>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => router.push(`/manager/packages/${pkg.id}/edit`)}
                      className="h-8 w-8"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleteId(pkg.id)}
                      className="h-8 w-8 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-baseline gap-1">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <span className="text-3xl font-bold text-primary">₺{pkg.fiyat}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{pkg.ay_miktari} ay • {pkg.gun_miktari} gün/hafta</span>
                </div>
                <div className="pt-2 border-t border-border/50">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full md:hidden"
                    onClick={() => router.push(`/manager/packages/${pkg.id}/edit`)}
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
        title="Paketi Sil"
        description="Bu üyelik paketini silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}



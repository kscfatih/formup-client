'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { salonApi } from '@/lib/api';
import { CreateSalonDto } from '@/lib/types/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Building2, Plus, Pencil, Trash2, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const salonSchema = z.object({
  adi: z.string().min(1, 'Salon adı gerekli').max(100),
  sehir: z.string().min(1, 'Şehir gerekli').max(100),
  ilçe: z.string().min(1, 'İlçe gerekli').max(100),
  mahalle: z.string().min(1, 'Mahalle gerekli').max(100),
  sokak: z.string().min(1, 'Sokak gerekli').max(30),
  bina_no: z.string().min(1, 'Bina no gerekli').max(10),
  adres: z.string().min(1, 'Adres gerekli'),
  salon_tipi: z.enum(['fitness', 'ozel']),
  uyelik_durumu: z.boolean(),
});

type SalonForm = z.infer<typeof salonSchema>;

export default function SalonsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSalon, setEditingSalon] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: salons, isLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<SalonForm>({
    resolver: zodResolver(salonSchema),
    defaultValues: {
      salon_tipi: 'fitness',
      uyelik_durumu: false,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateSalonDto) => salonApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salons'] });
      toast.success('Salon başarıyla oluşturuldu');
      setIsDialogOpen(false);
      reset();
    },
    onError: () => {
      toast.error('Salon oluşturulamadı');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreateSalonDto> }) =>
      salonApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salons'] });
      toast.success('Salon başarıyla güncellendi');
      setIsDialogOpen(false);
      setEditingSalon(null);
      reset();
    },
    onError: () => {
      toast.error('Salon güncellenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => salonApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salons'] });
      toast.success('Salon başarıyla silindi');
    },
    onError: () => {
      toast.error('Salon silinemedi');
    },
  });

  const onSubmit = (data: SalonForm) => {
    if (editingSalon) {
      updateMutation.mutate({ id: editingSalon, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (salon: any) => {
    setEditingSalon(salon.id);
    setValue('adi', salon.adi);
    setValue('sehir', salon.sehir);
    setValue('ilçe', salon.ilçe);
    setValue('mahalle', salon.mahalle);
    setValue('sokak', salon.sokak);
    setValue('bina_no', salon.bina_no);
    setValue('adres', salon.adres);
    setValue('salon_tipi', salon.salon_tipi);
    setValue('uyelik_durumu', salon.uyelik_durumu);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Bu salonu silmek istediğinize emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Salonlar</h1>
          <p className="text-muted-foreground">Salon yönetimi ve bilgileri</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingSalon(null);
            reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              Yeni Salon
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingSalon ? 'Salon Düzenle' : 'Yeni Salon Ekle'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="adi">Salon Adı *</Label>
                  <Input id="adi" {...register('adi')} />
                  {errors.adi && <p className="text-sm text-destructive">{errors.adi.message}</p>}
                </div>

                <div>
                  <Label htmlFor="salon_tipi">Salon Tipi *</Label>
                  <Select
                    value={watch('salon_tipi')}
                    onValueChange={(value) => setValue('salon_tipi', value as 'fitness' | 'ozel')}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fitness">Fitness</SelectItem>
                      <SelectItem value="ozel">Özel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2 pt-8">
                  <input
                    type="checkbox"
                    id="uyelik_durumu"
                    {...register('uyelik_durumu')}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  <Label htmlFor="uyelik_durumu">Üyelik Aktif</Label>
                </div>

                <div>
                  <Label htmlFor="sehir">Şehir *</Label>
                  <Input id="sehir" {...register('sehir')} />
                  {errors.sehir && <p className="text-sm text-destructive">{errors.sehir.message}</p>}
                </div>

                <div>
                  <Label htmlFor="ilçe">İlçe *</Label>
                  <Input id="ilçe" {...register('ilçe')} />
                  {errors.ilçe && <p className="text-sm text-destructive">{errors.ilçe.message}</p>}
                </div>

                <div>
                  <Label htmlFor="mahalle">Mahalle *</Label>
                  <Input id="mahalle" {...register('mahalle')} />
                  {errors.mahalle && <p className="text-sm text-destructive">{errors.mahalle.message}</p>}
                </div>

                <div>
                  <Label htmlFor="sokak">Sokak *</Label>
                  <Input id="sokak" {...register('sokak')} />
                  {errors.sokak && <p className="text-sm text-destructive">{errors.sokak.message}</p>}
                </div>

                <div>
                  <Label htmlFor="bina_no">Bina No *</Label>
                  <Input id="bina_no" {...register('bina_no')} />
                  {errors.bina_no && <p className="text-sm text-destructive">{errors.bina_no.message}</p>}
                </div>

                <div className="col-span-2">
                  <Label htmlFor="adres">Tam Adres *</Label>
                  <Textarea id="adres" {...register('adres')} rows={3} />
                  {errors.adres && <p className="text-sm text-destructive">{errors.adres.message}</p>}
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingSalon(null);
                    reset();
                  }}
                >
                  İptal
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90">
                  {editingSalon ? 'Güncelle' : 'Oluştur'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {!salons || salons.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="Henüz salon yok"
          description="İlk salonunuzu oluşturarak başlayın"
          actionLabel="Yeni Salon Ekle"
          onAction={() => setIsDialogOpen(true)}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {salons.map((salon) => (
            <Card key={salon.id} className="border-border/50 hover:border-primary/30 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="truncate">{salon.adi}</span>
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(salon)}
                      className="h-8 w-8"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(salon.id)}
                      className="h-8 w-8 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-start space-x-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-muted-foreground">{salon.sehir}, {salon.ilçe}</p>
                    <p className="text-xs text-muted-foreground">{salon.mahalle} • {salon.sokak} {salon.bina_no}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/50">
                  <span className="text-xs text-muted-foreground capitalize">{salon.salon_tipi}</span>
                  <span className={`text-xs px-2 py-1 rounded ${salon.uyelik_durumu ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {salon.uyelik_durumu ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}



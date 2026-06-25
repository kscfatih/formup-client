'use client';

import { useLayoutEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, type SubmitErrorHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { packageApi, salonApi } from '@/lib/api';
import { useManagerStore } from '@/lib/store/managerStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';

const packageSchema = z.object({
  salon: z.number().positive('Salon seçilmeli'),
  ay_miktari: z.number().int().positive('Ay miktarı pozitif olmalı'),
  gun_miktari: z.number().int().positive('Gün miktarı pozitif olmalı'),
  fiyat: z.number().positive('Fiyat pozitif olmalı'),
});

type PackageForm = z.infer<typeof packageSchema>;

export default function NewPackagePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { selectedSalonId } = useManagerStore();

  const { data: salons, isLoading: salonsLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<PackageForm>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      ay_miktari: 1,
      gun_miktari: 1,
      // positive() > 0; 0 geçersiz — kullanıcı değiştirmeden gönderim sessizce düşerdi
      fiyat: 1,
    },
  });

  // defaultValues ilk mount’ta sabitlenir; salon’u liste geldikten sonra doldur
  useLayoutEffect(() => {
    if (!salons?.length) return;
    const salonId =
      salons.length === 1
        ? salons[0].id
        : selectedSalonId != null && salons.some((s) => s.id === selectedSalonId)
          ? selectedSalonId
          : salons[0].id;
    setValue('salon', salonId, { shouldValidate: true });
  }, [salons, selectedSalonId, setValue]);

  const createMutation = useMutation({
    mutationFn: (data: PackageForm) => packageApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      toast.success('Paket başarıyla oluşturuldu');
      router.push('/manager/packages');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Paket oluşturulamadı');
    },
  });

  const onSubmit = (data: PackageForm) => {
    createMutation.mutate(data);
  };

  const onInvalid: SubmitErrorHandler<PackageForm> = (formErrors) => {
    const first =
      formErrors.salon?.message ||
      formErrors.ay_miktari?.message ||
      formErrors.gun_miktari?.message ||
      formErrors.fiyat?.message;
    toast.error(first ?? 'Lütfen formu kontrol edin.');
  };

  if (salonsLoading) return <LoadingSpinner />;

  if (!salons?.length) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Yeni Paket Oluştur</h1>
            <p className="text-muted-foreground">Paket eklemek için önce salon gerekir</p>
          </div>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground mb-4">Yönetiminize bağlı salon yok.</p>
            <Button type="button" onClick={() => router.push('/manager/salons')}>
              Salonlara git
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Yeni Paket Oluştur</h1>
          <p className="text-muted-foreground">Üyelik paketi bilgilerini girin</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Paket Bilgileri</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4">
            {salons && salons.length > 1 ? (
              <div className="space-y-2">
                <Label htmlFor="salon">Salon *</Label>
                <Select
                  value={watch('salon')?.toString() || ''}
                  onValueChange={(value) => setValue('salon', parseInt(value), { shouldValidate: true })}
                >
                  <SelectTrigger id="salon">
                    <SelectValue placeholder="Salon seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {salons.map((salon) => (
                      <SelectItem key={salon.id} value={salon.id.toString()}>
                        {salon.adi}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.salon && <p className="text-sm text-destructive">{errors.salon.message}</p>}
              </div>
            ) : salons && salons.length === 1 ? (
              <div className="space-y-2">
                <Label>Salon</Label>
                <Input value={salons[0].adi} disabled readOnly />
                {errors.salon && <p className="text-sm text-destructive">{errors.salon.message}</p>}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ay_miktari">Ay Miktarı *</Label>
                <Input
                  id="ay_miktari"
                  type="number"
                  min="1"
                  {...register('ay_miktari', { valueAsNumber: true })}
                />
                {errors.ay_miktari && <p className="text-sm text-destructive">{errors.ay_miktari.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="gun_miktari">Gün/Hafta *</Label>
                <Input
                  id="gun_miktari"
                  type="number"
                  min="1"
                  {...register('gun_miktari', { valueAsNumber: true })}
                />
                {errors.gun_miktari && <p className="text-sm text-destructive">{errors.gun_miktari.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiyat">Fiyat (₺) *</Label>
              <Input
                id="fiyat"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                {...register('fiyat', { valueAsNumber: true })}
              />
              {errors.fiyat && <p className="text-sm text-destructive">{errors.fiyat.message}</p>}
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={createMutation.isPending}
              >
                İptal
              </Button>
              <Button 
                type="submit" 
                className="bg-primary hover:bg-primary/90"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <>
                    <LoadingSpinner className="mr-2 h-4 w-4" />
                    Oluşturuluyor...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Oluştur
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}


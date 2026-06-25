'use client';

import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { packageApi, salonApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { useEffect } from 'react';

const packageSchema = z.object({
  salon: z.number().positive('Salon seçilmeli'),
  ay_miktari: z.number().int().positive('Ay miktarı pozitif olmalı'),
  gun_miktari: z.number().int().positive('Gün miktarı pozitif olmalı'),
  fiyat: z.number().positive('Fiyat pozitif olmalı'),
});

type PackageForm = z.infer<typeof packageSchema>;

export default function EditPackagePage() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const packageId = parseInt(params.id as string);

  const { data: pkg, isLoading: packageLoading } = useQuery({
    queryKey: ['package', packageId],
    queryFn: () => packageApi.getById(packageId),
  });

  const { data: salons, isLoading: salonsLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<PackageForm>({
    resolver: zodResolver(packageSchema),
  });

  useEffect(() => {
    if (pkg) {
      reset({
        salon: pkg.salon,
        ay_miktari: pkg.ay_miktari,
        gun_miktari: pkg.gun_miktari,
        fiyat: parseFloat(pkg.fiyat),
      });
    }
  }, [pkg, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: PackageForm) => packageApi.update(packageId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      queryClient.invalidateQueries({ queryKey: ['package', packageId] });
      toast.success('Paket başarıyla güncellendi');
      router.push('/manager/packages');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Paket güncellenemedi');
    },
  });

  const onSubmit = (data: PackageForm) => {
    updateMutation.mutate(data);
  };

  if (packageLoading || salonsLoading) return <LoadingSpinner />;

  if (!pkg) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Paket bulunamadı</p>
        <Button onClick={() => router.back()} className="mt-4">
          Geri Dön
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Paket Düzenle</h1>
          <p className="text-muted-foreground">Paket bilgilerini güncelleyin</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Paket Bilgileri</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                <Input value={salons[0].adi} disabled />
                <input type="hidden" {...register('salon')} value={salons[0].id} />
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
                min="0"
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
                disabled={updateMutation.isPending}
              >
                İptal
              </Button>
              <Button 
                type="submit" 
                className="bg-primary hover:bg-primary/90"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? (
                  <>
                    <LoadingSpinner className="mr-2 h-4 w-4" />
                    Güncelleniyor...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Güncelle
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


'use client';

import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { studentApi, salonApi, packageApi } from '@/lib/api';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useEffect, useMemo } from 'react';

const studentEditSchema = z.object({
  dogum_tarihi: z.string().min(1, 'Doğum tarihi gerekli'),
  salon: z.number().positive('Salon seçilmeli'),
  baslangic_tarihi: z.string().min(1, 'Başlangıç tarihi gerekli'),
  uyelik_paketi: z.number().positive('Paket seçilmeli'),
  indirim: z.number().int().min(0).max(100).optional(),
});

type StudentEditForm = z.infer<typeof studentEditSchema>;

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const studentId = parseInt(params.id as string);

  const { data: student, isLoading: studentLoading } = useQuery({
    queryKey: ['student', studentId],
    queryFn: () => studentApi.getById(studentId),
  });

  const { data: salons, isLoading: salonsLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const { data: packages, isLoading: packagesLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: packageApi.getAll,
  });

  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<StudentEditForm>({
    resolver: zodResolver(studentEditSchema),
  });

  const selectedSalon = watch('salon');

  const filteredPackages = useMemo(() => {
    if (!packages || !selectedSalon) return [];
    return packages.filter((pkg) => pkg.salon === selectedSalon);
  }, [packages, selectedSalon]);

  useEffect(() => {
    if (student) {
      reset({
        dogum_tarihi: student.dogum_tarihi,
        salon: student.salon,
        baslangic_tarihi: student.baslangic_tarihi,
        uyelik_paketi: student.uyelik_paketi,
        indirim: student.indirim,
      });
    }
  }, [student, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: StudentEditForm) => {
      // Backend expects nested user object for update, but we only update student fields
      return studentApi.update(studentId, data as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student', studentId] });
      toast.success('Öğrenci başarıyla güncellendi');
      router.push('/manager/students');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Öğrenci güncellenemedi');
    },
  });

  const onSubmit = (data: StudentEditForm) => {
    updateMutation.mutate(data);
  };

  if (studentLoading || salonsLoading || packagesLoading) return <LoadingSpinner />;

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Öğrenci bulunamadı</p>
        <Button onClick={() => router.back()} className="mt-4">
          Geri Dön
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Öğrenci Düzenle</h1>
          <p className="text-muted-foreground">
            {student.user_info.first_name} {student.user_info.last_name}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Kullanıcı Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Kullanıcı Adı</Label>
                <Input value={student.user_info.username} disabled />
                <p className="text-xs text-muted-foreground">Kullanıcı bilgileri değiştirilemez</p>
              </div>

              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={student.user_info.email} disabled />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ad</Label>
                <Input value={student.user_info.first_name} disabled />
              </div>

              <div className="space-y-2">
                <Label>Soyad</Label>
                <Input value={student.user_info.last_name} disabled />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Öğrenci Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dogum_tarihi">Doğum Tarihi *</Label>
                <Input
                  id="dogum_tarihi"
                  type="date"
                  {...register('dogum_tarihi')}
                />
                {errors.dogum_tarihi && (
                  <p className="text-sm text-destructive">{errors.dogum_tarihi.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="baslangic_tarihi">Başlangıç Tarihi *</Label>
                <Input
                  id="baslangic_tarihi"
                  type="datetime-local"
                  step="1"
                  {...register('baslangic_tarihi')}
                />
                {errors.baslangic_tarihi && (
                  <p className="text-sm text-destructive">{errors.baslangic_tarihi.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {salons && salons.length > 1 ? (
                <div className="space-y-2">
                  <Label htmlFor="salon">Salon *</Label>
                  <Select
                    value={watch('salon')?.toString() || ''}
                    onValueChange={(value) => {
                      setValue('salon', parseInt(value), { shouldValidate: true });
                      // Check if current package belongs to new salon
                      const currentPackage = watch('uyelik_paketi');
                      const packageBelongsToSalon = packages?.find(
                        (pkg) => pkg.id === currentPackage && pkg.salon === parseInt(value)
                      );
                      if (!packageBelongsToSalon) {
                        setValue('uyelik_paketi', 0); // Reset if package doesn't belong to new salon
                      }
                    }}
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
                  {errors.salon && (
                    <p className="text-sm text-destructive">{errors.salon.message}</p>
                  )}
                </div>
              ) : salons && salons.length === 1 ? (
                <div className="space-y-2">
                  <Label>Salon</Label>
                  <Input value={salons[0].adi} disabled />
                  <input type="hidden" {...register('salon')} value={salons[0].id} />
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="uyelik_paketi">Üyelik Paketi *</Label>
                <Select
                  value={watch('uyelik_paketi')?.toString() || ''}
                  onValueChange={(value) => setValue('uyelik_paketi', parseInt(value), { shouldValidate: true })}
                  disabled={!selectedSalon || filteredPackages.length === 0}
                >
                  <SelectTrigger id="uyelik_paketi">
                    <SelectValue placeholder={
                      !selectedSalon ? 'Önce salon seçin' :
                        filteredPackages.length === 0 ? 'Paket yok' :
                          'Paket seçin'
                    } />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredPackages.map((pkg) => (
                      <SelectItem key={pkg.id} value={pkg.id.toString()}>
                        {pkg.ay_miktari} ay - ₺{pkg.fiyat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.uyelik_paketi && (
                  <p className="text-sm text-destructive">{errors.uyelik_paketi.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="indirim">İndirim Oranı (%)</Label>
              <Input
                id="indirim"
                type="number"
                min="0"
                max="100"
                {...register('indirim', { valueAsNumber: true })}
                placeholder="0"
              />
              {errors.indirim && (
                <p className="text-sm text-destructive">{errors.indirim.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-2">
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
    </div>
  );
}


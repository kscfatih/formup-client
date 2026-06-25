'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { classApi, studentApi, trainerApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';

const classSchema = z.object({
  adi: z.string().min(1, 'Ders adı gerekli'),
  tarih: z.string().min(1, 'Tarih gerekli'),
  sure: z.number().min(15, 'Süre en az 15 dakika olmalı').max(300, 'Süre en fazla 300 dakika olabilir'),
  dongusel: z.boolean().optional(),
  egitmen: z.number().positive('Eğitmen seçilmeli'),
  ogrenciler: z.array(z.number()).min(1, 'En az bir öğrenci seçilmeli'),
});

type ClassForm = z.infer<typeof classSchema>;

export default function NewClassPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);

  // URL'den başlangıç tarihini al
  const startParam = searchParams.get('start');
  const defaultDate = startParam ? new Date(startParam) : new Date();

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['students'],
    queryFn: studentApi.getAll,
  });

  const { data: trainers, isLoading: trainersLoading } = useQuery({
    queryKey: ['trainers'],
    queryFn: trainerApi.getAll,
  });

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<ClassForm>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      adi: '',
      tarih: defaultDate.toISOString().slice(0, 16),
      sure: 60,
      dongusel: false,
      egitmen: undefined,
      ogrenciler: [],
    },
  });

  useEffect(() => {
    if (startParam) {
      const date = new Date(startParam);
      setValue('tarih', date.toISOString().slice(0, 16));
    }
  }, [startParam, setValue]);

  const createMutation = useMutation({
    mutationFn: async (data: ClassForm) => {
      const classData = {
        adi: data.adi,
        egitmen: data.egitmen,
        ogrenciler: data.ogrenciler,
        tarih: new Date(data.tarih).toISOString(),
        sure: data.sure,
        dongusel: Boolean(data.dongusel),
      };

      return classApi.create(classData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast.success('Ders başarıyla oluşturuldu');
      router.push('/manager/classes');
    },
    onError: (error: any) => {
      console.error('Ders oluşturma hatası:', error);
      const errorData = error.response?.data;
      let errorMsg = 'Ders oluşturulamadı';
      
      if (errorData) {
        if (errorData.detail) {
          errorMsg = errorData.detail;
        } else if (errorData.adi) {
          errorMsg = Array.isArray(errorData.adi) ? errorData.adi[0] : errorData.adi;
        } else if (errorData.tarih) {
          errorMsg = Array.isArray(errorData.tarih) ? errorData.tarih[0] : errorData.tarih;
        } else if (errorData.egitmen) {
          errorMsg = Array.isArray(errorData.egitmen) ? errorData.egitmen[0] : errorData.egitmen;
        } else if (errorData.ogrenciler) {
          errorMsg = Array.isArray(errorData.ogrenciler) ? errorData.ogrenciler[0] : errorData.ogrenciler;
        }
      }
      
      toast.error(errorMsg);
    },
  });

  const handleStudentToggle = (studentId: number) => {
    setSelectedStudents((prev) => {
      const newSelection = prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId];
      setValue('ogrenciler', newSelection, { shouldValidate: true });
      return newSelection;
    });
  };

  const onSubmit = (data: ClassForm) => {
    createMutation.mutate(data);
  };

  const donguselVal = watch('dongusel');

  if (studentsLoading || trainersLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Yeni Ders Oluştur</h1>
          <p className="text-muted-foreground">Ders bilgilerini doldurun</p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.back()}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Geri
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Sol Kolon: Ders Bilgileri */}
          <div className="space-y-6">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Ders Bilgileri</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="adi">Ders Adı *</Label>
                  <Input
                    id="adi"
                    {...register('adi')}
                    placeholder="Örn: Kardiyo Antrenmanı"
                    className={errors.adi ? 'border-destructive' : ''}
                  />
                  {errors.adi && (
                    <p className="text-sm text-destructive">{errors.adi.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="egitmen">Eğitmen *</Label>
                  <Select
                    value={watch('egitmen')?.toString() || ''}
                    onValueChange={(value) => setValue('egitmen', parseInt(value), { shouldValidate: true })}
                  >
                    <SelectTrigger id="egitmen" className={errors.egitmen ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Eğitmen seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {trainers?.map((trainer) => (
                        <SelectItem key={trainer.id} value={trainer.id.toString()}>
                          {trainer.user_info.first_name} {trainer.user_info.last_name}
                          {trainer.salon_adi && ` - ${trainer.salon_adi}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.egitmen && (
                    <p className="text-sm text-destructive">{errors.egitmen.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tarih">Tarih ve Saat *</Label>
                  <Input
                    id="tarih"
                    type="datetime-local"
                    {...register('tarih')}
                    className={errors.tarih ? 'border-destructive' : ''}
                  />
                  {errors.tarih && (
                    <p className="text-sm text-destructive">{errors.tarih.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sure">Süre (dakika) *</Label>
                  <Input
                    id="sure"
                    type="number"
                    min="15"
                    max="300"
                    step="15"
                    {...register('sure', { valueAsNumber: true })}
                    className={errors.sure ? 'border-destructive' : ''}
                  />
                  {errors.sure && (
                    <p className="text-sm text-destructive">{errors.sure.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    15 dakika ile 300 dakika arasında olmalı
                  </p>
                </div>

                <div className="flex items-start space-x-3 rounded-lg border border-border/50 p-3">
                  <Checkbox
                    id="dongusel"
                    checked={Boolean(donguselVal)}
                    onCheckedChange={(v) => setValue('dongusel', Boolean(v), { shouldValidate: true })}
                  />
                  <div className="space-y-1">
                    <Label htmlFor="dongusel" className="cursor-pointer font-medium leading-none">
                      Haftalık tekrarla
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Her hafta aynı gün ve saatte tekrarlanır; süre bitince listeden kalkmaz. Tek seferlik dersler süre dolunca gizlenir.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sağ Kolon: Öğrenci Seçimi */}
          <div className="space-y-6">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Öğrenci Seçimi *</CardTitle>
              </CardHeader>
              <CardContent>
                {!students || students.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Henüz öğrenci bulunmamaktadır.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {students.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center space-x-3 p-3 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                      >
                        <input
                          type="checkbox"
                          id={`student-${student.id}`}
                          checked={selectedStudents.includes(student.id)}
                          onChange={() => handleStudentToggle(student.id)}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <Label
                          htmlFor={`student-${student.id}`}
                          className="flex-1 cursor-pointer"
                        >
                          <div className="font-medium">
                            {student.user_info.first_name} {student.user_info.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {student.user_info.email}
                          </div>
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
                {errors.ogrenciler && (
                  <p className="text-sm text-destructive mt-2">
                    {errors.ogrenciler.message}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Submit Butonu */}
        <div className="flex justify-end gap-4 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            İptal
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? (
              <>
                <LoadingSpinner />
                <span className="ml-2">Oluşturuluyor...</span>
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Ders Oluştur
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

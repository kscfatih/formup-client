'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { studentApi, salonApi, packageApi } from '@/lib/api';
import { useManagerStore } from '@/lib/store/managerStore';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useMemo } from 'react';


const studentSchema = z.object({
  user: z.object({
    username: z.string().min(3, 'Kullanıcı adı en az 3 karakter'),
    first_name: z.string().min(1, 'Ad gerekli'),
    last_name: z.string().min(1, 'Soyad gerekli'),
    email: z.string().email('Geçerli email giriniz'),
    password: z.string().min(8, 'Şifre en az 8 karakter'),
  }),
  dogum_tarihi: z.string().min(1, 'Doğum tarihi gerekli'),
  salon: z.number().positive('Salon seçilmeli'),
  baslangic_tarihi: z.string().min(1, 'Başlangıç tarihi gerekli'),
  uyelik_paketi: z.number().positive('Paket seçilmeli'),
  indirim: z.number().int().min(0).max(100).optional(),
  // Fiziksel Veriler (Opsiyonel ama önerilen)
  fiziksel: z.object({
    boy: z.number().min(0).optional(),
    kilo: z.number().min(0).optional(),
    kol: z.number().min(0).optional(),
    omuz: z.number().min(0).optional(),
    gogus: z.number().min(0).optional(),
    basen: z.number().min(0).optional(),
    bacak: z.number().min(0).optional(),
  }).optional(),
});

type StudentForm = z.infer<typeof studentSchema>;

export default function NewStudentPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { selectedSalonId } = useManagerStore();

  const { data: salons, isLoading: salonsLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const { data: packages, isLoading: packagesLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: packageApi.getAll,
  });

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<StudentForm>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      salon: selectedSalonId || salons?.[0]?.id || undefined,
      baslangic_tarihi: format(new Date(), 'yyyy-MM-dd\'T\'HH:mm:ss'),
      indirim: 0,
    },
  });

  // Tek salon varsa otomatik seç
  useEffect(() => {
    if (salons && salons.length === 1) {
      setValue('salon', salons[0].id, { shouldValidate: true });
    }
  }, [salons, setValue]);

  const selectedSalon = watch('salon');

  const filteredPackages = useMemo(() => {
    if (!packages || !selectedSalon) return [];
    return packages.filter((pkg) => pkg.salon === selectedSalon);
  }, [packages, selectedSalon]);

  // Seçili salona ait tek paket varsa otomatik seç
  useEffect(() => {
    if (filteredPackages.length === 1) {
      setValue('uyelik_paketi', filteredPackages[0].id, { shouldValidate: true });
    }
  }, [filteredPackages, setValue]);

  const createMutation = useMutation({
    mutationFn: async (data: StudentForm) => {
      const studentData: Parameters<typeof studentApi.create>[0] = {
        user: {
          phone_number: data.user.username,
          first_name: data.user.first_name,
          last_name: data.user.last_name,
          email: data.user.email,
          password: data.user.password,
        },
        salon: data.salon,
        dogum_tarihi: data.dogum_tarihi,
        baslangic_tarihi: data.baslangic_tarihi,
        indirim: data.indirim ?? 0,
      };
      if (data.uyelik_paketi != null && data.uyelik_paketi > 0) {
        studentData.uyelik_paketi = data.uyelik_paketi;
      }

      if (data.fiziksel?.boy != null && data.fiziksel?.kilo != null) {
        studentData.initial_boy = Number(data.fiziksel.boy);
        studentData.initial_kilo = Number(data.fiziksel.kilo);
        if (data.fiziksel.kol != null) studentData.initial_kol = Number(data.fiziksel.kol);
        if (data.fiziksel.omuz != null) studentData.initial_omuz = Number(data.fiziksel.omuz);
        if (data.fiziksel.gogus != null) studentData.initial_gogus = Number(data.fiziksel.gogus);
        if (data.fiziksel.basen != null) studentData.initial_basen = Number(data.fiziksel.basen);
        if (data.fiziksel.bacak != null) studentData.initial_bacak = Number(data.fiziksel.bacak);
      }

      return studentApi.create(studentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Öğrenci başarıyla oluşturuldu');
      router.push('/manager/students');
    },
    onError: (error: any) => {
      console.error(error);
      const errorData = error.response?.data as Record<string, unknown> | undefined;
      const messages: string[] = [];

      if (errorData?.detail && typeof errorData.detail === 'string') {
        messages.push(errorData.detail);
      }
      if (errorData?.user && typeof errorData.user === 'object') {
        const u = errorData.user as Record<string, unknown>;
        for (const key of ['phone_number', 'username', 'email', 'first_name', 'last_name', 'password']) {
          const v = u[key];
          if (Array.isArray(v) && v[0]) messages.push(`${key === 'phone_number' || key === 'username' ? 'Telefon' : key}: ${v[0]}`);
          else if (typeof v === 'string' && v) messages.push(v);
        }
      }
      ['uyelik_paketi', 'salon', 'dogum_tarihi', 'baslangic_tarihi'].forEach((key) => {
        const v = errorData?.[key];
        if (Array.isArray(v) && v[0]) messages.push(`${key === 'uyelik_paketi' ? 'Paket' : key}: ${v[0]}`);
        else if (typeof v === 'string' && v) messages.push(v);
      });

      const errorMsg = messages.length > 0 ? messages[0] : 'Öğrenci oluşturulamadı';
      toast.error(errorMsg);
    },
  });

  const onSubmit = (data: StudentForm) => {
    createMutation.mutate(data);
  };

  if (salonsLoading || packagesLoading) return <LoadingSpinner />;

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
          <h1 className="text-3xl font-bold">Yeni Öğrenci Ekle</h1>
          <p className="text-muted-foreground">Öğrenci ve fiziksel bilgilerini girin</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Kullanıcı Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Same User Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">Telefon (Kullanıcı adı) *</Label>
                <Input id="username" {...register('user.username')} placeholder="05XXXXXXXXX" />
                {errors.user?.username && <p className="text-sm text-destructive">{errors.user.username.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input id="email" type="email" {...register('user.email')} placeholder="ornek@email.com" />
                {errors.user?.email && <p className="text-sm text-destructive">{errors.user.email.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">Ad *</Label>
                <Input id="first_name" {...register('user.first_name')} placeholder="Ahmet" />
                {errors.user?.first_name && <p className="text-sm text-destructive">{errors.user.first_name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Soyad *</Label>
                <Input id="last_name" {...register('user.last_name')} placeholder="Yılmaz" />
                {errors.user?.last_name && <p className="text-sm text-destructive">{errors.user.last_name.message}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Şifre *</Label>
              <Input id="password" type="password" {...register('user.password')} placeholder="En az 8 karakter" />
              {errors.user?.password && <p className="text-sm text-destructive">{errors.user.password.message}</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Salon & Paket Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Same Date/Salon Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dogum_tarihi">Doğum Tarihi *</Label>
                <Input
                  id="dogum_tarihi"
                  type="date"
                  {...register('dogum_tarihi')}
                />
                {errors.dogum_tarihi && <p className="text-sm text-destructive">{errors.dogum_tarihi.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="baslangic_tarihi">Başlangıç Tarihi *</Label>
                <Input
                  id="baslangic_tarihi"
                  type="datetime-local"
                  step="1"
                  {...register('baslangic_tarihi')}
                />
                {errors.baslangic_tarihi && <p className="text-sm text-destructive">{errors.baslangic_tarihi.message}</p>}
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
                      setValue('uyelik_paketi', 0);
                    }}
                  >
                    <SelectTrigger><SelectValue placeholder="Salon seçin" /></SelectTrigger>
                    <SelectContent>
                      {salons.map((s) => <SelectItem key={s.id} value={s.id.toString()}>{s.adi}</SelectItem>)}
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

              <div className="space-y-2">
                <Label htmlFor="uyelik_paketi">Üyelik Paketi *</Label>
                <Select
                  value={watch('uyelik_paketi')?.toString() || ''}
                  onValueChange={(value) => setValue('uyelik_paketi', parseInt(value), { shouldValidate: true })}
                  disabled={!selectedSalon || filteredPackages.length === 0}
                >
                  <SelectTrigger><SelectValue placeholder="Paket seçin" /></SelectTrigger>
                  <SelectContent>
                    {filteredPackages.map((pkg) => (
                      <SelectItem key={pkg.id} value={pkg.id.toString()}>{pkg.ay_miktari} ay - ₺{pkg.fiyat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.uyelik_paketi && <p className="text-sm text-destructive">{errors.uyelik_paketi.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="indirim">İndirim Oranı (%)</Label>
              <Input id="indirim" type="number" min="0" max="100" {...register('indirim', { valueAsNumber: true })} />
            </div>
          </CardContent>
        </Card>

        {/* PHYSICAL DATA SECTION */}
        <Card>
          <CardHeader>
            <CardTitle>Fiziksel Ölçümler (Opsiyonel)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="boy">Boy (cm)</Label>
                <Input id="boy" type="number" {...register('fiziksel.boy', { valueAsNumber: true })} placeholder="180" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kilo">Kilo (kg)</Label>
                <Input id="kilo" type="number" {...register('fiziksel.kilo', { valueAsNumber: true })} placeholder="75" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kol">Kol (cm)</Label>
                <Input id="kol" type="number" {...register('fiziksel.kol', { valueAsNumber: true })} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="omuz">Omuz (cm)</Label>
                <Input id="omuz" type="number" {...register('fiziksel.omuz', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gogus">Göğüs (cm)</Label>
                <Input id="gogus" type="number" {...register('fiziksel.gogus', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="basen">Basen (cm)</Label>
                <Input id="basen" type="number" {...register('fiziksel.basen', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bacak">Bacak (cm)</Label>
                <Input id="bacak" type="number" {...register('fiziksel.bacak', { valueAsNumber: true })} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={createMutation.isPending}>İptal</Button>
          <Button type="submit" disabled={createMutation.isPending}>
            {createMutation.isPending ? <><LoadingSpinner className="mr-2 h-4 w-4" /> Oluşturuluyor...</> : <><Save className="mr-2 h-4 w-4" /> Öğrenci Oluştur</>}
          </Button>
        </div>
      </form>
    </div>
  );
}


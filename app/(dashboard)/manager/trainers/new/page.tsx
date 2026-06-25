'use client';

import { useState, useLayoutEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, type SubmitErrorHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { trainerApi, salonApi } from '@/lib/api';
import { useManagerStore } from '@/lib/store/managerStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ArrowLeft, Save, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

const trainerSchema = z.object({
  user: z.object({
    username: z.string().min(3, 'Kullanıcı adı en az 3 karakter'),
    first_name: z.string().min(1, 'Ad gerekli'),
    last_name: z.string().min(1, 'Soyad gerekli'),
    email: z.string().email('Geçerli email giriniz'),
    password: z.string().min(8, 'Şifre en az 8 karakter'),
  }),
  salon: z.number().positive('Salon seçilmeli'),
  oz_gecmis: z.string().optional(),
  egitim_alani: z.enum(['yakin_dovus', 'fitness', 'reformer', 'gymnastic']),
});

type TrainerForm = z.infer<typeof trainerSchema>;

export default function NewTrainerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { selectedSalonId } = useManagerStore();
  const [resimFile, setResimFile] = useState<File | null>(null);
  const [resimPreview, setResimPreview] = useState<string | null>(null);
  const [sertifikaFile, setSertifikaFile] = useState<File | null>(null);
  const [sertifikaPreview, setSertifikaPreview] = useState<string | null>(null);

  const { data: salons, isLoading: salonsLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<TrainerForm>({
    resolver: zodResolver(trainerSchema),
    defaultValues: {
      egitim_alani: 'fitness',
    },
  });

  // Salon listesi yüklendikten sonra RHF içinde salon alanını doldur (defaultValues ilk mount'ta sabitlenir)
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
    mutationFn: async (data: TrainerForm) => {
      return trainerApi.create({
        user: data.user,
        salon: data.salon,
        oz_gecmis: data.oz_gecmis,
        egitim_alani: data.egitim_alani,
        resim: resimFile ?? undefined,
        sertifika: sertifikaFile ?? undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      toast.success('Eğitmen başarıyla oluşturuldu');
      router.push('/manager/trainers');
    },
    onError: (error: any) => {
      console.error('Eğitmen oluşturma hatası:', error);
      const errorData = error.response?.data;
      const status = error.response?.status;
      let errorMsg = 'Eğitmen oluşturulamadı';

      if (status === 500 || (typeof errorData === 'string' && (errorData.includes('<') || errorData.includes('Server Error')))) {
        errorMsg = 'Sunucu hatası. Telefon formatını (05XXXXXXXXX) ve bilgileri kontrol edip tekrar deneyin.';
      } else if (errorData && typeof errorData === 'object' && !Array.isArray(errorData)) {
        if (errorData.detail) {
          const d = errorData.detail;
          errorMsg = typeof d === 'string' ? d : Array.isArray(d) ? d[0] : String(d);
        } else if (errorData.user) {
          const u = errorData.user as Record<string, unknown>;
          const parts = (['phone_number', 'email', 'first_name', 'last_name', 'password'] as const)
            .map((k) => (Array.isArray(u[k]) ? (u[k] as string[])[0] : u[k] ? String(u[k]) : null))
            .filter(Boolean);
          if (parts.length > 0) errorMsg = parts.join('. ');
        } else {
          const firstMsg = Object.entries(errorData).map(([k, v]) => {
            if (Array.isArray(v) && v[0]) return `${k}: ${v[0]}`;
            if (typeof v === 'string') return `${k}: ${v}`;
            return null;
          }).find(Boolean);
          if (firstMsg) errorMsg = firstMsg;
        }
      }

      toast.error(errorMsg);
    },
  });

const handleResimChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    if (!file.type.startsWith('image/')) {
      toast.error('Sadece resim dosyası yükleyebilirsiniz');
      return;
    }
    setResimFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setResimPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }
};

const handleSertifikaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    setSertifikaFile(file);
    // PDF veya resim dosyası için önizleme oluştur
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSertifikaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
      // PDF için önizleme yok, sadece dosya adını göster
      setSertifikaPreview(null);
    }
  }
};

const onSubmit = (data: TrainerForm) => {
  createMutation.mutate(data);
};

  const onInvalid: SubmitErrorHandler<TrainerForm> = (formErrors) => {
    const u = formErrors.user;
    const first =
      formErrors.salon?.message ||
      u?.username?.message ||
      u?.email?.message ||
      u?.first_name?.message ||
      u?.last_name?.message ||
      u?.password?.message ||
      formErrors.egitim_alani?.message;
    toast.error(first ?? 'Lütfen formdaki zorunlu alanları kontrol edin.');
  };

if (salonsLoading) return <LoadingSpinner />;

if (!salons?.length) {
  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" type="button" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Yeni Eğitmen Ekle</h1>
          <p className="text-muted-foreground">Eğitmen oluşturmak için en az bir salon gerekir</p>
        </div>
      </div>
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">
            Henüz yönetiminize bağlı salon yok veya liste yüklenemedi. Önce salon ekleyin veya sayfayı yenileyin.
          </p>
          <Button className="mt-4" type="button" onClick={() => router.push('/manager/salons')}>
            Salonlara git
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

return (
  <div className="max-w-3xl mx-auto space-y-6 pb-6">
    <div className="flex items-center gap-4">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>
      <div>
        <h1 className="text-3xl font-bold">Yeni Eğitmen Ekle</h1>
        <p className="text-muted-foreground">Eğitmen bilgilerini girin</p>
      </div>
    </div>

    <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Kullanıcı Bilgileri</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="username">Telefon (Kullanıcı adı) *</Label>
              <Input
                id="username"
                {...register('user.username')}
                placeholder="05XXXXXXXXX"
              />
              {errors.user?.username && (
                <p className="text-sm text-destructive">{errors.user.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...register('user.email')}
                placeholder="ornek@email.com"
              />
              {errors.user?.email && (
                <p className="text-sm text-destructive">{errors.user.email.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name">Ad *</Label>
              <Input
                id="first_name"
                {...register('user.first_name')}
                placeholder="Ahmet"
              />
              {errors.user?.first_name && (
                <p className="text-sm text-destructive">{errors.user.first_name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="last_name">Soyad *</Label>
              <Input
                id="last_name"
                {...register('user.last_name')}
                placeholder="Yılmaz"
              />
              {errors.user?.last_name && (
                <p className="text-sm text-destructive">{errors.user.last_name.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Şifre *</Label>
            <Input
              id="password"
              type="password"
              {...register('user.password')}
              placeholder="En az 8 karakter"
            />
            {errors.user?.password && (
              <p className="text-sm text-destructive">{errors.user.password.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Eğitmen Bilgileri</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                {errors.salon && (
                  <p className="text-sm text-destructive">{errors.salon.message}</p>
                )}
              </div>
            ) : salons && salons.length === 1 ? (
              <div className="space-y-2">
                <Label>Salon</Label>
                <Input value={salons[0].adi} disabled readOnly />
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="egitim_alani">Eğitim Alanı *</Label>
              <Select
                value={watch('egitim_alani')}
                onValueChange={(value: any) => setValue('egitim_alani', value, { shouldValidate: true })}
              >
                <SelectTrigger id="egitim_alani">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fitness">Fitness</SelectItem>
                  <SelectItem value="yakin_dovus">Yakın Dövüş</SelectItem>
                  <SelectItem value="reformer">Reformer</SelectItem>
                  <SelectItem value="gymnastic">Gymnastic</SelectItem>
                </SelectContent>
              </Select>
              {errors.egitim_alani && (
                <p className="text-sm text-destructive">{errors.egitim_alani.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="oz_gecmis">Özgeçmiş</Label>
            <Textarea
              id="oz_gecmis"
              {...register('oz_gecmis')}
              placeholder="Eğitim geçmişi ve deneyimler..."
              rows={4}
            />
            {errors.oz_gecmis && (
              <p className="text-sm text-destructive">{errors.oz_gecmis.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="resim">Profil Resmi</Label>
            <div className="flex items-center gap-4">
              {resimPreview && (
                <div className="relative">
                  <img
                    src={resimPreview}
                    alt="Preview"
                    className="h-24 w-24 rounded-full object-cover border-2 border-primary"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    onClick={() => {
                      setResimFile(null);
                      setResimPreview(null);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              )}
              <div className="flex-1">
                <Input
                  id="resim"
                  type="file"
                  accept="image/*"
                  onChange={handleResimChange}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  PNG, JPG veya JPEG (Maks. 5MB)
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sertifika">Sertifika Belgesi</Label>
            <Input
              id="sertifika"
              type="file"
              accept="image/*,.pdf"
              onChange={handleSertifikaChange}
            />
            {sertifikaFile && (
              <p className="text-sm text-primary flex items-center gap-2">
                <Upload className="h-4 w-4" />
                {sertifikaFile.name}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              PDF veya resim dosyası (Maks. 10MB)
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-2">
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
              Eğitmen Oluştur
            </>
          )}
        </Button>
      </div>
    </form>
  </div>
);
}


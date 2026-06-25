'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { trainerApi, salonApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ArrowLeft, Save, Upload, X, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

const trainerEditSchema = z.object({
  salon: z.number().positive('Salon seçilmeli'),
  oz_gecmis: z.string().optional(),
  egitim_alani: z.enum(['yakin_dovus', 'fitness', 'reformer', 'gymnastic'], {
    message: 'Geçerli bir eğitim alanı seçiniz',
  }),
});

type TrainerEditForm = z.infer<typeof trainerEditSchema>;

export default function EditTrainerPage() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const trainerId = parseInt(params.id as string);
  const [resimFile, setResimFile] = useState<File | null>(null);
  const [resimPreview, setResimPreview] = useState<string | null>(null);
  const [sertifikaFile, setSertifikaFile] = useState<File | null>(null);
  const [sertifikaPreview, setSertifikaPreview] = useState<string | null>(null);

  const { data: trainer, isLoading: trainerLoading } = useQuery({
    queryKey: ['trainer', trainerId],
    queryFn: () => trainerApi.getById(trainerId),
  });

  const { data: salons, isLoading: salonsLoading } = useQuery({
    queryKey: ['salons'],
    queryFn: salonApi.getAll,
  });

  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<TrainerEditForm>({
    resolver: zodResolver(trainerEditSchema),
    defaultValues: {
      egitim_alani: 'fitness',
    },
  });

  useEffect(() => {
    if (trainer) {
      const egitimAlani = trainer.egitim_alani && 
        ['yakin_dovus', 'fitness', 'reformer', 'gymnastic'].includes(trainer.egitim_alani)
        ? trainer.egitim_alani
        : 'fitness';
      
      reset({
        salon: trainer.salon,
        oz_gecmis: trainer.oz_gecmis || '',
        egitim_alani: egitimAlani,
      }, { keepErrors: false });
      if (trainer.resim) {
        setResimPreview(trainer.resim);
      }
    }
  }, [trainer, reset]);

  const updateMutation = useMutation({
    mutationFn: async (data: TrainerEditForm) => {
      const formData: any = {
        salon: data.salon,
        egitim_alani: data.egitim_alani || 'fitness',
      };
      
      if (data.oz_gecmis) {
        formData.oz_gecmis = data.oz_gecmis;
      }
      
      if (resimFile) {
        formData.resim = resimFile;
      }
      
      if (sertifikaFile) {
        formData.sertifika = sertifikaFile;
      }
      
      return trainerApi.update(trainerId, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      queryClient.invalidateQueries({ queryKey: ['trainer', trainerId] });
      toast.success('Eğitmen başarıyla güncellendi');
      router.push('/manager/trainers');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Eğitmen güncellenemedi');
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
    }
  };

  const onSubmit = (data: TrainerEditForm) => {
    updateMutation.mutate(data);
  };

  if (trainerLoading || salonsLoading) return <LoadingSpinner />;

  if (!trainer) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Eğitmen bulunamadı</p>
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
          <h1 className="text-3xl font-bold">Eğitmen Düzenle</h1>
          <p className="text-muted-foreground">
            {trainer.user_info.first_name} {trainer.user_info.last_name}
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
                <Input value={trainer.user_info.username} disabled />
                <p className="text-xs text-muted-foreground">Kullanıcı bilgileri değiştirilemez</p>
              </div>

              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={trainer.user_info.email} disabled />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ad</Label>
                <Input value={trainer.user_info.first_name} disabled />
              </div>

              <div className="space-y-2">
                <Label>Soyad</Label>
                <Input value={trainer.user_info.last_name} disabled />
              </div>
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
                  <Input value={salons[0].adi} disabled />
                  <input type="hidden" {...register('salon')} value={salons[0].id} />
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="egitim_alani">Eğitim Alanı *</Label>
                <Select
                  value={watch('egitim_alani')}
                  onValueChange={(value: any) => {
                    const egitimAlani = (value || 'fitness') as 'yakin_dovus' | 'fitness' | 'reformer' | 'gymnastic';
                    setValue('egitim_alani', egitimAlani, { 
                      shouldValidate: true 
                    });
                  }}
                >
                  <SelectTrigger id="egitim_alani">
                    <SelectValue placeholder="Eğitim alanı seçin" />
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
                    {resimFile && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                        onClick={() => {
                          setResimFile(null);
                          setResimPreview(trainer?.resim || null);
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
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
                    {resimFile ? 'Yeni resim seçildi' : 'Mevcut resmi değiştirmek için yeni resim seçin'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sertifika">Sertifika Belgesi</Label>
              {trainer.sertifika && !sertifikaFile && (
                <div className="mb-2">
                  <a 
                    href={trainer.sertifika} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline flex items-center gap-2"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Mevcut sertifikayı görüntüle
                  </a>
                </div>
              )}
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
                {sertifikaFile ? 'Yeni sertifika seçildi' : 'Sertifikayı değiştirmek için yeni dosya seçin'}
              </p>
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


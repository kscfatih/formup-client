'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { mealsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { UtensilsCrossed, Plus, CheckCircle, Calendar, User } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import type { BeslenmeProgrami, Yemekler } from '@/lib/types/api';
import { getCurrentProgramWeek, programGunFromDate } from '@/lib/utils/programWeek';

const mealSchema = z.object({
  yemek_adi: z.string().min(1, 'Yemek adı gerekli'),
  miktar: z.number().min(0.1, 'Miktar en az 0.1 olmalı'),
  yeme_sekli: z.enum(['tabak', 'kase', 'bardak']).optional(),
});

type MealForm = z.infer<typeof mealSchema>;

function mealProgramSubtitle(meal: Yemekler) {
  const parts: string[] = [];
  if (meal.hafta != null) parts.push(`Hafta ${meal.hafta}`);
  if (meal.gun_adi) parts.push(meal.gun_adi);
  const ogun =
    meal.ogun_slot === 'ozel' && meal.ogun_etiket
      ? meal.ogun_etiket
      : meal.ogun_slot_display || undefined;
  if (ogun) parts.push(ogun);
  return parts.length ? parts.join(' · ') : null;
}

function AssignedMealCard({
  meal,
  onYedim,
  yedimPending,
}: {
  meal: Yemekler;
  onYedim: () => void;
  yedimPending: boolean;
}) {
  const progLine = mealProgramSubtitle(meal);
  return (
    <Card className="border-border/50">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-lg">{meal.yemek_adi}</h3>
              <Badge className="bg-primary/20 text-primary shrink-0">Atama</Badge>
              {meal.tuketildi_mi && <Badge className="bg-green-500/20 text-green-500 shrink-0">Yedim</Badge>}
            </div>

            {meal.beslenme_programi_adi ? (
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground/80">{meal.beslenme_programi_adi}</span>
                {progLine ? ` · ${progLine}` : ''}
              </p>
            ) : progLine ? (
              <p className="text-sm text-muted-foreground">{progLine}</p>
            ) : null}

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span>
                {meal.miktar} {meal.yeme_sekli || 'porsiyon'}
              </span>
              {meal.ogun_saati ? <span>Saat: {meal.ogun_saati}</span> : null}
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 shrink-0" />
                <span>
                  {new Date(meal.created_date).toLocaleDateString('tr-TR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>

            {meal.nosy_api_data && meal.nosy_api_data.length > 0 && (
              <div className="pt-2 border-t border-border/50">
                <p className="text-xs font-semibold mb-1">Beslenme Değerleri:</p>
                <div className="flex flex-wrap gap-2">
                  {meal.nosy_api_data.slice(0, 5).map((deger, idx) => (
                    <span key={idx} className="text-xs bg-muted px-2 py-1 rounded-md">
                      {deger.deger}: {deger.miktar} {deger.tip}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {meal.assigned_by_adi && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground pt-1">
                <User className="h-3 w-3" />
                <span>Atayan: {meal.assigned_by_adi}</span>
              </div>
            )}
          </div>
          {!meal.tuketildi_mi && (
            <Button
              type="button"
              onClick={onYedim}
              disabled={yedimPending}
              className="shrink-0 bg-green-500 hover:bg-green-600"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Yedim
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function MealsPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [assignSubTab, setAssignSubTab] = useState<'today' | 'week'>('today');

  const { data: meals, isLoading: mealsLoading } = useQuery({
    queryKey: ['meals'],
    queryFn: mealsApi.getAll,
  });

  const { data: programs, isLoading: programsLoading } = useQuery({
    queryKey: ['beslenme-programlari'],
    queryFn: () => mealsApi.getBeslenmePrograms(),
  });

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<MealForm>({
    resolver: zodResolver(mealSchema),
    defaultValues: {
      yemek_adi: '',
      miktar: 1,
      yeme_sekli: 'tabak',
    },
  });

  const assignedMeals = useMemo(() => {
    if (!meals) return [];
    return meals.filter((meal) => meal.is_assignment);
  }, [meals]);

  const mealLogs = useMemo(() => {
    if (!meals) return [];
    return meals.filter((meal) => !meal.is_assignment);
  }, [meals]);

  const programMeals = useMemo(
    () => assignedMeals.filter((m) => m.beslenme_programi != null),
    [assignedMeals]
  );

  const legacyMeals = useMemo(
    () => assignedMeals.filter((m) => m.beslenme_programi == null),
    [assignedMeals]
  );

  const todayGun = programGunFromDate(new Date());

  const programBlocks = useMemo(() => {
    if (!programs?.length) return [];
    return programs.map((p: BeslenmeProgrami) => {
      const { week, ended } = getCurrentProgramWeek(p.baslangic_tarihi, p.hafta_sayisi);
      const forProgram = programMeals.filter((m) => m.beslenme_programi === p.id);
      const pending = forProgram.filter((m) => !m.tuketildi_mi);
      const pendingToday = pending.filter((m) => !ended && m.hafta === week && m.gun === todayGun);
      const pendingThisWeek = pending
        .filter((m) => !ended && m.hafta === week)
        .slice()
        .sort((a, b) => (a.gun ?? 99) - (b.gun ?? 99) || (a.sira ?? 0) - (b.sira ?? 0));
      const completed = forProgram.filter((m) => m.tuketildi_mi);
      return {
        program: p,
        week,
        ended,
        pendingToday,
        pendingThisWeek,
        completed,
        pendingAll: pending,
      };
    });
  }, [programs, programMeals, todayGun]);

  const legacyPending = legacyMeals.filter((m) => !m.tuketildi_mi);
  const legacyCompleted = legacyMeals.filter((m) => m.tuketildi_mi);

  const anyProgramPendingToday = programBlocks.some((b) => b.pendingToday.length > 0);
  const anyProgramPendingWeek = programBlocks.some((b) => b.pendingThisWeek.length > 0);

  const showEmptyToday =
    !legacyPending.length &&
    !anyProgramPendingToday &&
    programBlocks.every((b) => b.ended || b.pendingAll.length === 0);

  const createMealMutation = useMutation({
    mutationFn: async (data: MealForm) => {
      if (!user?.profile?.id) {
        throw new Error('Öğrenci bilgisi bulunamadı');
      }

      const mealData = {
        ogrenci: user.profile.id,
        yemek_adi: data.yemek_adi,
        miktar: data.miktar,
        yeme_sekli: data.yeme_sekli,
      };

      return mealsApi.create(mealData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      toast.success('Yemek başarıyla eklendi');
      reset();
      setIsDialogOpen(false);
    },
    onError: (error: unknown) => {
      const msg =
        error && typeof error === 'object' && 'response' in error
          ? (error as { response?: { data?: { detail?: string } } }).response?.data?.detail
          : null;
      toast.error(msg || 'Yemek eklenemedi');
    },
  });

  const markAsEatenMutation = useMutation({
    mutationFn: async (mealId: number) => {
      return mealsApi.update(mealId, { tuketildi_mi: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      toast.success('Yemek "Yedim" olarak işaretlendi');
    },
    onError: (error: unknown) => {
      const msg =
        error && typeof error === 'object' && 'response' in error
          ? (error as { response?: { data?: { detail?: string } } }).response?.data?.detail
          : null;
      toast.error(msg || 'İşlem başarısız');
    },
  });

  const onSubmit = (data: MealForm) => {
    createMealMutation.mutate(data);
  };

  if (mealsLoading || programsLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Yemeklerim</h1>
          <p className="text-muted-foreground">Günlük yemek takibiniz</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              Yemek Ekle
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yemek Ekle</DialogTitle>
              <DialogDescription>Günlük yemek takibinize yeni bir yemek ekleyin</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="yemek_adi">Yemek Adı</Label>
                  <Input id="yemek_adi" {...register('yemek_adi')} placeholder="Örn: Tavuk göğsü" />
                  {errors.yemek_adi && <p className="text-sm text-destructive">{errors.yemek_adi.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="miktar">Miktar</Label>
                  <Input
                    id="miktar"
                    type="number"
                    step="0.1"
                    {...register('miktar', { valueAsNumber: true })}
                    placeholder="1"
                  />
                  {errors.miktar && <p className="text-sm text-destructive">{errors.miktar.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="yeme_sekli">Yeme Şekli</Label>
                  <Select
                    value={watch('yeme_sekli')}
                    onValueChange={(value) => setValue('yeme_sekli', value as 'tabak' | 'kase' | 'bardak')}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Yeme şekli seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tabak">Tabak</SelectItem>
                      <SelectItem value="kase">Kase</SelectItem>
                      <SelectItem value="bardak">Bardak</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  İptal
                </Button>
                <Button type="submit" disabled={createMealMutation.isPending}>
                  {createMealMutation.isPending ? 'Ekleniyor...' : 'Ekle'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {programs && programs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {programs.map((p) => {
            const { week, ended } = getCurrentProgramWeek(p.baslangic_tarihi, p.hafta_sayisi);
            return (
              <div
                key={p.id}
                className="text-sm px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20"
              >
                <strong>{p.adi}</strong>
                <span className="text-muted-foreground ml-2">
                  {ended ? 'Program süresi doldu' : `Hafta ${week} / ${p.hafta_sayisi}`}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <Tabs defaultValue="assigned" className="space-y-4">
        <TabsList>
          <TabsTrigger value="assigned">Atanan Yemekler ({assignedMeals.length})</TabsTrigger>
          <TabsTrigger value="logs">Yemek Loglarım ({mealLogs.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="assigned" className="space-y-4">
          {assignedMeals.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="Henüz atanan yemek yok"
              description="Eğitmeniniz size yemek atadığında burada görünecek"
            />
          ) : (
            <>
              <Tabs value={assignSubTab} onValueChange={(v) => setAssignSubTab(v as 'today' | 'week')}>
                <TabsList>
                  <TabsTrigger value="today">Bugün</TabsTrigger>
                  <TabsTrigger value="week">Bu hafta</TabsTrigger>
                </TabsList>

                <TabsContent value="today" className="mt-4 space-y-6">
                  {programBlocks.map(
                    ({ program: p, ended, pendingToday, week }) =>
                      pendingToday.length > 0 && (
                        <Card key={p.id} className="border-border/50">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                              <Calendar className="h-5 w-5" />
                              {p.adi}
                              <span className="text-sm font-normal text-muted-foreground">
                                {ended ? '(süre doldu)' : `· Hafta ${week}/${p.hafta_sayisi}`}
                              </span>
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            {pendingToday.map((meal) => (
                              <AssignedMealCard
                                key={meal.id}
                                meal={meal}
                                onYedim={() => markAsEatenMutation.mutate(meal.id)}
                                yedimPending={markAsEatenMutation.isPending}
                              />
                            ))}
                          </CardContent>
                        </Card>
                      )
                  )}

                  {legacyPending.length > 0 && (
                    <Card className="border-border/50">
                      <CardHeader>
                        <CardTitle className="text-lg">Diğer atamalar</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {legacyPending.map((meal) => (
                          <AssignedMealCard
                            key={meal.id}
                            meal={meal}
                            onYedim={() => markAsEatenMutation.mutate(meal.id)}
                            yedimPending={markAsEatenMutation.isPending}
                          />
                        ))}
                      </CardContent>
                    </Card>
                  )}

                  {showEmptyToday && (
                    <EmptyState
                      icon={UtensilsCrossed}
                      title="Bugün için bekleyen atama yok"
                      description="Bu hafta sekmesinden menünüze göz atabilirsiniz"
                    />
                  )}
                </TabsContent>

                <TabsContent value="week" className="mt-4 space-y-6">
                  {programBlocks.map(
                    ({ program: p, ended, pendingThisWeek, week }) =>
                      pendingThisWeek.length > 0 && (
                        <Card key={`w-${p.id}`} className="border-border/50">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                              <UtensilsCrossed className="h-5 w-5" />
                              {p.adi}
                              <span className="text-sm font-normal text-muted-foreground">
                                {ended ? '(süre doldu)' : `· Hafta ${week}/${p.hafta_sayisi}`}
                              </span>
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            {pendingThisWeek.map((meal) => (
                              <AssignedMealCard
                                key={meal.id}
                                meal={meal}
                                onYedim={() => markAsEatenMutation.mutate(meal.id)}
                                yedimPending={markAsEatenMutation.isPending}
                              />
                            ))}
                          </CardContent>
                        </Card>
                      )
                  )}

                  {legacyPending.length > 0 && (
                    <Card className="border-border/50">
                      <CardHeader>
                        <CardTitle className="text-lg">Diğer atamalar</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {legacyPending.map((meal) => (
                          <AssignedMealCard
                            key={`lw-${meal.id}`}
                            meal={meal}
                            onYedim={() => markAsEatenMutation.mutate(meal.id)}
                            yedimPending={markAsEatenMutation.isPending}
                          />
                        ))}
                      </CardContent>
                    </Card>
                  )}

                  {!anyProgramPendingWeek && legacyPending.length === 0 && (
                    <EmptyState
                      icon={UtensilsCrossed}
                      title="Bu hafta bekleyen atama yok"
                      description="Harika! Bu haftalık öğünleri tamamladıysanız böyle devam edin"
                    />
                  )}
                </TabsContent>
              </Tabs>

              {programBlocks.some((b) => b.completed.length > 0) && (
                <Card className="border-green-500/30 bg-green-500/5">
                  <CardHeader>
                    <CardTitle className="text-green-600 flex items-center">
                      <CheckCircle className="mr-2 h-5 w-5" />
                      Tamamlanan (program)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {programBlocks.map(
                        ({ program: p, completed }) =>
                          completed.length > 0 && (
                            <div key={`c-${p.id}`}>
                              <p className="text-sm font-medium mb-2">{p.adi}</p>
                              <div className="space-y-2">
                                {completed.map((meal) => (
                                  <div
                                    key={meal.id}
                                    className="p-3 rounded-lg bg-muted/50 flex flex-wrap items-center justify-between gap-2 text-sm"
                                  >
                                    <span>{meal.yemek_adi}</span>
                                    <span className="text-green-600 shrink-0">
                                      {meal.hafta != null ? `Hafta ${meal.hafta}` : ''}
                                      {meal.gun_adi ? ` · ${meal.gun_adi}` : ''} · ✓
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {legacyCompleted.length > 0 && (
                <Card className="border-green-500/30 bg-green-500/5">
                  <CardHeader>
                    <CardTitle className="text-green-600 flex items-center">
                      <CheckCircle className="mr-2 h-5 w-5" />
                      Tamamlanan (diğer)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {legacyCompleted.map((meal) => (
                        <div
                          key={meal.id}
                          className="p-3 rounded-lg bg-muted/50 flex items-center justify-between"
                        >
                          <span>{meal.yemek_adi}</span>
                          <span className="text-sm text-green-600 font-medium">✓ Yedim</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          {mealLogs.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="Henüz yemek logu yok"
              description="Günlük yemek takibinize başlayın"
            />
          ) : (
            <div className="space-y-4">
              {mealLogs.map((meal) => (
                <Card key={meal.id} className="border-border/50">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg">{meal.yemek_adi}</h3>
                          <Badge className="bg-muted">Log</Badge>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>
                            {meal.miktar} {meal.yeme_sekli || 'porsiyon'}
                          </span>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {new Date(meal.created_date).toLocaleDateString('tr-TR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>

                        {meal.nosy_api_data && meal.nosy_api_data.length > 0 && (
                          <div className="pt-2 border-t border-border/50">
                            <p className="text-xs font-semibold mb-1">Beslenme Değerleri:</p>
                            <div className="flex flex-wrap gap-2">
                              {meal.nosy_api_data.slice(0, 5).map((deger, idx) => (
                                <span key={idx} className="text-xs bg-muted px-2 py-1 rounded-md">
                                  {deger.deger}: {deger.miktar} {deger.tip}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

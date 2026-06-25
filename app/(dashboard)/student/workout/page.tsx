'use client';

import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workoutApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dumbbell, CheckCircle, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import type { OgrenciHareketleri, AntrenmanProgrami } from '@/lib/types/api';
import { getCurrentProgramWeek, programGunFromDate } from '@/lib/utils/programWeek';

function ExerciseAccordion({
  exercise,
  onDone,
  pending,
  isSubmitting,
}: {
  exercise: OgrenciHareketleri;
  onDone: () => void;
  pending: boolean;
  isSubmitting?: boolean;
}) {
  return (
    <details className="group border-b border-border/40 last:border-0">
      <summary className="flex items-center gap-4 py-3 px-4 cursor-pointer hover:bg-muted/50 list-none [&::-webkit-details-marker]:hidden">
        <span className="w-8 shrink-0 text-muted-foreground transition-transform group-open:rotate-90">▶</span>
        <span className="flex-1 font-medium">{exercise.hareket_adi}</span>
        <span className="text-sm text-muted-foreground shrink-0">
          {exercise.set_miktarı} set × {exercise.tekrar_miktari} tekrar
        </span>
      </summary>
      <div className="px-4 pb-4 pt-0 space-y-4">
        {exercise.hareket_dokuman && (() => {
          const url = exercise.hareket_dokuman;
          const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(url);
          const isImage = /\.(gif|webp|png|jpe?g|svg|bmp)$/i.test(url);
          if (isVideo) {
            return (
              <div className="rounded-lg overflow-hidden border border-border/50 bg-black/5 max-w-sm mx-auto">
                <video src={url} controls className="w-full h-auto" preload="metadata" playsInline />
              </div>
            );
          }
          if (isImage) {
            return (
              <div className="rounded-lg overflow-hidden border border-border/50 bg-black/5 max-w-sm mx-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={exercise.hareket_adi} className="w-full h-auto object-cover" loading="lazy" />
              </div>
            );
          }
          return (
            <div className="rounded-lg border border-border/50 bg-muted/50 max-w-sm mx-auto p-6 text-center text-muted-foreground text-sm">
              <Dumbbell className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>Bu hareket için görsel/video henüz yüklenmemiş.</p>
            </div>
          );
        })()}
        <div className="flex justify-between items-center bg-muted/30 p-3 rounded-lg">
          <div className="text-sm space-y-1">
            <p>
              <strong>Set:</strong> {exercise.set_miktarı}
            </p>
            <p>
              <strong>Tekrar:</strong> {exercise.tekrar_miktari}
            </p>
            <p>
              <strong>Dinlenme:</strong> {exercise.dinlenme_süresi} sn
            </p>
            {exercise.program != null && exercise.hafta != null && exercise.gun != null ? (
              <p className="text-muted-foreground">
                Hafta {exercise.hafta}
                {exercise.gun_adi ? ` · ${exercise.gun_adi}` : ''}
              </p>
            ) : null}
          </div>
          {pending ? (
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              type="button"
              onClick={onDone}
              disabled={isSubmitting}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Tamamla
            </Button>
          ) : (
            <span className="text-sm text-green-600 font-medium">Tamamlandı</span>
          )}
        </div>
      </div>
    </details>
  );
}

export default function WorkoutPage() {
  const queryClient = useQueryClient();
  const [studentTab, setStudentTab] = useState<'today' | 'week'>('today');

  const { data: exercises, isLoading: exercisesLoading } = useQuery({
    queryKey: ['student-exercises'],
    queryFn: workoutApi.getStudentExercises,
  });

  const { data: programs, isLoading: programsLoading } = useQuery({
    queryKey: ['antrenman-programlari'],
    queryFn: () => workoutApi.getPrograms(),
  });

  const todayGun = programGunFromDate(new Date());

  const completeMutation = useMutation({
    mutationFn: (id: number) => workoutApi.markExerciseCompleted(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['student-exercises'] });
      const previous = queryClient.getQueryData<OgrenciHareketleri[]>(['student-exercises']);
      queryClient.setQueryData<OgrenciHareketleri[]>(['student-exercises'], (old) =>
        old?.map((e) => (e.id === id ? { ...e, tamamlanma_durumu: true } : e)) ?? []
      );
      return { previous };
    },
    onError: (err: unknown, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['student-exercises'], context.previous);
      }
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
          : null;
      toast.error(msg ? String(msg) : 'Tamamlama kaydedilemedi. Tekrar deneyin.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['student-exercises'] });
    },
  });

  const handleDone = (exercise: OgrenciHareketleri) => {
    if (exercise.tamamlanma_durumu) return;
    completeMutation.mutate(exercise.id);
    toast.success('Egzersiz tamamlandı!');
  };

  const legacyExercises = useMemo(() => exercises?.filter((e) => e.program == null) ?? [], [exercises]);

  const programBlocks = useMemo(() => {
    if (!programs?.length || !exercises) return [];
    return programs.map((p: AntrenmanProgrami) => {
      const { week, ended } = getCurrentProgramWeek(p.baslangic_tarihi, p.hafta_sayisi);
      const forProgram = exercises.filter((e) => e.program === p.id);
      const pending = forProgram.filter((e) => !e.tamamlanma_durumu);
      const completed = forProgram.filter((e) => e.tamamlanma_durumu);
      const pendingToday = pending.filter((e) => !ended && e.hafta === week && e.gun === todayGun);
      const pendingThisWeek = pending
        .filter((e) => !ended && e.hafta === week)
        .slice()
        .sort((a, b) => (a.gun ?? 99) - (b.gun ?? 99) || (a.sira ?? 0) - (b.sira ?? 0));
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
  }, [programs, exercises, todayGun]);

  const legacyPending = legacyExercises.filter((e) => !e.tamamlanma_durumu);
  const legacyCompleted = legacyExercises.filter((e) => e.tamamlanma_durumu);

  const anyProgramPendingToday = programBlocks.some((b) => b.pendingToday.length > 0);
  const anyProgramPendingWeek = programBlocks.some((b) => b.pendingThisWeek.length > 0);

  if (exercisesLoading || programsLoading) return <LoadingSpinner />;

  const showEmptyToday =
    !legacyPending.length &&
    !anyProgramPendingToday &&
    programBlocks.every((b) => b.ended || b.pendingAll.length === 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Antrenman Programım</h1>
        <p className="text-muted-foreground">
          Programlarına göre günlük ve haftalık egzersizlerini takip et
        </p>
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

      <Tabs value={studentTab} onValueChange={(v) => setStudentTab(v as 'today' | 'week')}>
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
                  <CardContent>
                    <div className="space-y-1">
                      {pendingToday.map((exercise) => (
                        <ExerciseAccordion
                          key={exercise.id}
                          exercise={exercise}
                          pending={!exercise.tamamlanma_durumu}
                          onDone={() => handleDone(exercise)}
                          isSubmitting={completeMutation.isPending}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
          )}

          {legacyPending.length > 0 && (
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Diğer atamalar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {legacyPending.map((exercise) => (
                    <ExerciseAccordion
                      key={exercise.id}
                      exercise={exercise}
                      pending
                      onDone={() => handleDone(exercise)}
                      isSubmitting={completeMutation.isPending}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {showEmptyToday && (
            <EmptyState
              icon={Dumbbell}
              title="Bugün için bekleyen egzersiz yok"
              description="Bu hafta sekmesinden programını kontrol edebilir veya eğitmeninle iletişime geçebilirsin"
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
                      <Dumbbell className="h-5 w-5" />
                      {p.adi}
                      <span className="text-sm font-normal text-muted-foreground">
                        {ended ? '(süre doldu)' : `· Hafta ${week}/${p.hafta_sayisi}`}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      {pendingThisWeek.map((exercise) => (
                        <ExerciseAccordion
                          key={exercise.id}
                          exercise={exercise}
                          pending={!exercise.tamamlanma_durumu}
                          onDone={() => handleDone(exercise)}
                          isSubmitting={completeMutation.isPending}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
          )}

          {legacyPending.length > 0 && (
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Diğer atamalar (serbest)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {legacyPending.map((exercise) => (
                    <ExerciseAccordion
                      key={`lw-${exercise.id}`}
                      exercise={exercise}
                      pending
                      onDone={() => handleDone(exercise)}
                      isSubmitting={completeMutation.isPending}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {!anyProgramPendingWeek && legacyPending.length === 0 && (
            <EmptyState
              icon={Dumbbell}
              title="Bu hafta bekleyen egzersiz yok"
              description="Harika! Tüm haftalık görevleri tamamladıysan böyle kalmaya devam et"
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
                        {completed.map((exercise) => (
                          <div
                            key={exercise.id}
                            className="p-3 rounded-lg bg-muted/50 flex items-center justify-between text-sm"
                          >
                            <span>{exercise.hareket_adi}</span>
                            <span className="text-green-600">Hafta {exercise.hafta} · ✓</span>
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
              Tamamlanan (serbest)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {legacyCompleted.map((exercise) => (
                <div
                  key={exercise.id}
                  className="p-3 rounded-lg bg-muted/50 flex items-center justify-between"
                >
                  <span>{exercise.hareket_adi}</span>
                  <span className="text-sm text-green-600 font-medium">✓ Tamamlandı</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

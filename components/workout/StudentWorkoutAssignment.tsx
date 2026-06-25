'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workoutApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dumbbell, Plus, Trash2, ChevronUp, ChevronDown, Calendar, Save } from 'lucide-react';
import { toast } from 'sonner';
import type { AntrenmanGun } from '@/lib/types/api';

const GUNLER: { value: AntrenmanGun; label: string; short: string }[] = [
  { value: 1, label: 'Pazartesi', short: 'Pzt' },
  { value: 2, label: 'Salı', short: 'Sal' },
  { value: 3, label: 'Çarşamba', short: 'Çar' },
  { value: 4, label: 'Perşembe', short: 'Per' },
  { value: 5, label: 'Cuma', short: 'Cum' },
  { value: 6, label: 'Cumartesi', short: 'Cmt' },
  { value: 7, label: 'Pazar', short: 'Paz' },
];

function newRowKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type DraftRow = {
  key: string;
  gun: AntrenmanGun;
  hareketId: number;
  tekrar_miktari: number;
  set_miktarı: number;
  dinlenme_süresi: number;
};

type Props = {
  studentId: number;
};

export function StudentWorkoutAssignment({ studentId }: Props) {
  const queryClient = useQueryClient();
  const [activeGun, setActiveGun] = useState<AntrenmanGun>(1);
  const [programAdi, setProgramAdi] = useState('');
  const [haftaSayisi, setHaftaSayisi] = useState(4);
  const [baslangic, setBaslangic] = useState(() => new Date().toISOString().slice(0, 10));
  const [aciklama, setAciklama] = useState('');
  const [templateRows, setTemplateRows] = useState<DraftRow[]>([]);

  const [legacyHareketId, setLegacyHareketId] = useState<string>('');
  const [legacyTekrar, setLegacyTekrar] = useState(12);
  const [legacySet, setLegacySet] = useState(3);
  const [legacyDinlenme, setLegacyDinlenme] = useState(45);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: allExercises, isLoading: exercisesLoading } = useQuery({
    queryKey: ['exercises'],
    queryFn: workoutApi.getExercises,
  });

  const { data: allPlans, isLoading: plansLoading } = useQuery({
    queryKey: ['student-exercises'],
    queryFn: workoutApi.getStudentExercises,
  });

  const { data: programs, isLoading: programsLoading } = useQuery({
    queryKey: ['antrenman-programlari', studentId],
    queryFn: () => workoutApi.getPrograms(studentId),
  });

  const studentPlans = useMemo(
    () => (allPlans?.filter((p) => p.ogrenci === studentId) ?? []),
    [allPlans, studentId]
  );

  const filteredExercises = useMemo(() => {
    if (!allExercises) return [];
    if (!searchTerm) return allExercises;
    return allExercises.filter((ex) => ex.adi.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [allExercises, searchTerm]);

  const addMutation = useMutation({
    mutationFn: (payload: { hareket: number; tekrar_miktari: number; set_miktarı: number; dinlenme_süresi: number }) =>
      workoutApi.createStudentExercise({
        ogrenci: studentId,
        hareket: payload.hareket,
        tekrar_miktari: payload.tekrar_miktari,
        set_miktarı: payload.set_miktarı,
        dinlenme_süresi: payload.dinlenme_süresi,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-exercises'] });
      toast.success('Egzersiz plana eklendi');
    },
    onError: (e: unknown) => {
      const msg =
        e && typeof e === 'object' && 'response' in e
          ? (e as { response?: { data?: unknown } }).response?.data
          : null;
      console.error('Add workout error:', e, msg);
      toast.error(msg && typeof msg === 'object' && 'detail' in msg ? String((msg as { detail: unknown }).detail) : 'Eklenemedi');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => workoutApi.deleteStudentExercise(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-exercises'] });
      toast.success('Egzersiz plandan kaldırıldı');
    },
    onError: () => toast.error('Kaldırılamadı'),
  });

  const createProgramMutation = useMutation({
    mutationFn: workoutApi.createProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-exercises'] });
      queryClient.invalidateQueries({ queryKey: ['antrenman-programlari'] });
      toast.success('Antrenman programı oluşturuldu');
      setProgramAdi('');
      setAciklama('');
      setTemplateRows([]);
      setHaftaSayisi(4);
      setBaslangic(new Date().toISOString().slice(0, 10));
    },
    onError: (e: unknown) => {
      const data =
        e && typeof e === 'object' && 'response' in e
          ? (e as { response?: { data?: Record<string, unknown> } }).response?.data
          : undefined;
      const msg =
        data && typeof data === 'object'
          ? Object.entries(data)
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`)
              .join(' ')
          : null;
      toast.error(msg || 'Program oluşturulamadı');
    },
  });

  const deleteProgramMutation = useMutation({
    mutationFn: workoutApi.deleteProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-exercises'] });
      queryClient.invalidateQueries({ queryKey: ['antrenman-programlari'] });
      toast.success('Program silindi');
    },
    onError: () => toast.error('Program silinemedi'),
  });

  const addTemplateRowForGun = (gun: AntrenmanGun) => {
    if (!allExercises?.length) {
      toast.error('Önce hareket kütüphanesinde egzersiz olmalı');
      return;
    }
    const firstId = allExercises[0].id;
    setTemplateRows((prev) => [
      ...prev,
      {
        key: newRowKey(),
        gun,
        hareketId: firstId,
        tekrar_miktari: 12,
        set_miktarı: 3,
        dinlenme_süresi: 45,
      },
    ]);
  };

  const updateRow = (key: string, patch: Partial<DraftRow>) => {
    setTemplateRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  const removeRow = (key: string) => {
    setTemplateRows((prev) => prev.filter((r) => r.key !== key));
  };

  const moveRowInDay = (gun: AntrenmanGun, key: string, dir: -1 | 1) => {
    setTemplateRows((prev) => {
      const dayRows = prev.filter((r) => r.gun === gun);
      const idx = dayRows.findIndex((r) => r.key === key);
      if (idx < 0) return prev;
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= dayRows.length) return prev;
      const keysOrder = dayRows.map((r) => r.key);
      [keysOrder[idx], keysOrder[swapIdx]] = [keysOrder[swapIdx], keysOrder[idx]];
      const others = prev.filter((r) => r.gun !== gun);
      const reordered = keysOrder.map((k) => prev.find((r) => r.key === k)!);
      return [...others, ...reordered];
    });
  };

  const buildGunlukPlan = () => {
    const gunluk_plan: {
      gun: AntrenmanGun;
      sira: number;
      hareket: number;
      tekrar_miktari: number;
      set_miktarı: number;
      dinlenme_süresi: number;
    }[] = [];
    for (const g of GUNLER) {
      const forDay = templateRows.filter((r) => r.gun === g.value);
      forDay.forEach((r, idx) => {
        gunluk_plan.push({
          gun: g.value,
          sira: idx,
          hareket: r.hareketId,
          tekrar_miktari: r.tekrar_miktari,
          set_miktarı: r.set_miktarı,
          dinlenme_süresi: r.dinlenme_süresi,
        });
      });
    }
    return gunluk_plan;
  };

  const handleSaveProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!programAdi.trim()) {
      toast.error('Program adı girin');
      return;
    }
    if (haftaSayisi < 1 || haftaSayisi > 52) {
      toast.error('Hafta sayısı 1–52 olmalı');
      return;
    }
    const gunluk_plan = buildGunlukPlan();
    if (gunluk_plan.length === 0) {
      toast.error('Haftalık şablonda en az bir günde egzersiz ekleyin');
      return;
    }
    createProgramMutation.mutate({
      ogrenci: studentId,
      adi: programAdi.trim(),
      hafta_sayisi: haftaSayisi,
      baslangic_tarihi: baslangic,
      aciklama: aciklama.trim() || null,
      gunluk_plan,
    });
  };

  const handleLegacyAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!legacyHareketId) {
      toast.error('Hareket seçin');
      return;
    }
    addMutation.mutate({
      hareket: parseInt(legacyHareketId, 10),
      tekrar_miktari: legacyTekrar,
      set_miktarı: legacySet,
      dinlenme_süresi: legacyDinlenme,
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Antrenman programları
          </CardTitle>
        </CardHeader>
        <CardContent>
          {programsLoading ? (
            <LoadingSpinner />
          ) : !programs?.length ? (
            <p className="text-sm text-muted-foreground">Henüz kayıtlı program yok. Aşağıdan oluşturabilirsiniz.</p>
          ) : (
            <ul className="space-y-2">
              {programs.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2 px-3 rounded-lg bg-muted/50"
                >
                  <div>
                    <strong>{p.adi}</strong>
                    <span className="text-muted-foreground text-sm ml-2">
                      {p.hafta_sayisi} hafta · başlangıç {p.baslangic_tarihi}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive border-destructive/50"
                    disabled={deleteProgramMutation.isPending}
                    onClick={() => {
                      if (confirm(`“${p.adi}” programını ve tüm haftalık satırlarını silmek istiyor musunuz?`)) {
                        deleteProgramMutation.mutate(p.id);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Programı sil
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Save className="h-5 w-5" />
            Yeni program oluştur
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProgram} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2 sm:col-span-2">
                <Label>Program adı</Label>
                <Input value={programAdi} onChange={(e) => setProgramAdi(e.target.value)} placeholder="Örn. Güç kazanımı – Faz 1" required />
              </div>
              <div className="space-y-2">
                <Label>Hafta sayısı</Label>
                <Input
                  type="number"
                  min={1}
                  max={52}
                  value={haftaSayisi}
                  onChange={(e) => setHaftaSayisi(parseInt(e.target.value, 10) || 1)}
                />
              </div>
              <div className="space-y-2">
                <Label>Başlangıç tarihi</Label>
                <Input type="date" value={baslangic} onChange={(e) => setBaslangic(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Açıklama (isteğe bağlı)</Label>
              <Textarea value={aciklama} onChange={(e) => setAciklama(e.target.value)} rows={2} placeholder="Kısa not…" />
            </div>

            <div className="space-y-2">
              <Label>Hareket ara</Label>
              <Input placeholder="Egzersiz ara…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

            <div>
              <Label className="mb-2 block">Haftalık şablon (bir hafta; sistem tüm haftalara çoğaltır)</Label>
              <Tabs value={String(activeGun)} onValueChange={(v) => setActiveGun(parseInt(v, 10) as AntrenmanGun)}>
                <TabsList className="flex flex-wrap h-auto gap-1">
                  {GUNLER.map((g) => (
                    <TabsTrigger key={g.value} value={String(g.value)} className="text-xs sm:text-sm">
                      {g.short}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {GUNLER.map((g) => {
                  const rowsThis = templateRows.filter((r) => r.gun === g.value);
                  return (
                    <TabsContent key={g.value} value={String(g.value)} className="mt-4 space-y-3">
                      <p className="text-sm font-medium text-muted-foreground">{g.label}</p>
                      {rowsThis.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Bu gün için henüz egzersiz yok.</p>
                      ) : (
                        <ul className="space-y-3">
                          {rowsThis.map((row) => (
                            <li
                              key={row.key}
                              className="flex flex-col gap-3 p-3 rounded-lg border border-border/60 bg-muted/20 sm:flex-row sm:flex-wrap sm:items-end"
                            >
                              <div className="space-y-2 min-w-[180px] flex-1">
                                <Label className="text-xs">Hareket</Label>
                                <Select
                                  value={String(row.hareketId)}
                                  onValueChange={(v) => updateRow(row.key, { hareketId: parseInt(v, 10) })}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {filteredExercises.map((ex) => (
                                      <SelectItem key={ex.id} value={String(ex.id)}>
                                        {ex.adi}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2 w-20">
                                <Label className="text-xs">Tekrar</Label>
                                <Input
                                  type="number"
                                  min={1}
                                  value={row.tekrar_miktari}
                                  onChange={(e) =>
                                    updateRow(row.key, { tekrar_miktari: parseInt(e.target.value, 10) || 1 })
                                  }
                                />
                              </div>
                              <div className="space-y-2 w-20">
                                <Label className="text-xs">Set</Label>
                                <Input
                                  type="number"
                                  min={1}
                                  value={row.set_miktarı}
                                  onChange={(e) => updateRow(row.key, { set_miktarı: parseInt(e.target.value, 10) || 1 })}
                                />
                              </div>
                              <div className="space-y-2 w-24">
                                <Label className="text-xs">Dinlenme sn</Label>
                                <Input
                                  type="number"
                                  min={0}
                                  value={row.dinlenme_süresi}
                                  onChange={(e) =>
                                    updateRow(row.key, { dinlenme_süresi: parseInt(e.target.value, 10) || 0 })
                                  }
                                />
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  onClick={() => moveRowInDay(g.value, row.key, -1)}
                                >
                                  <ChevronUp className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  onClick={() => moveRowInDay(g.value, row.key, 1)}
                                >
                                  <ChevronDown className="h-4 w-4" />
                                </Button>
                                <Button type="button" variant="ghost" size="icon" onClick={() => removeRow(row.key)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => addTemplateRowForGun(g.value)}
                        disabled={exercisesLoading || !allExercises?.length}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Bu güne egzersiz ekle
                      </Button>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </div>

            <Button type="submit" disabled={createProgramMutation.isPending || exercisesLoading}>
              {createProgramMutation.isPending ? <LoadingSpinner className="h-4 w-4" /> : 'Programı kaydet'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Tek egzersiz ekle (program dışı)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {exercisesLoading ? (
            <LoadingSpinner />
          ) : !allExercises?.length ? (
            <p className="text-muted-foreground">Önce hareket kütüphanesine hareket ekleyin.</p>
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleLegacyAdd} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end">
                <div className="space-y-2">
                  <Label>Hareket</Label>
                  <Select value={legacyHareketId} onValueChange={setLegacyHareketId} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredExercises.map((ex) => (
                        <SelectItem key={ex.id} value={String(ex.id)}>
                          {ex.adi}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tekrar</Label>
                  <Input type="number" min={1} value={legacyTekrar} onChange={(e) => setLegacyTekrar(parseInt(e.target.value, 10) || 1)} />
                </div>
                <div className="space-y-2">
                  <Label>Set</Label>
                  <Input type="number" min={1} value={legacySet} onChange={(e) => setLegacySet(parseInt(e.target.value, 10) || 1)} />
                </div>
                <div className="space-y-2">
                  <Label>Dinlenme (sn)</Label>
                  <Input type="number" min={0} value={legacyDinlenme} onChange={(e) => setLegacyDinlenme(parseInt(e.target.value, 10) || 0)} />
                </div>
                <Button type="submit" disabled={addMutation.isPending || !legacyHareketId}>
                  {addMutation.isPending ? <LoadingSpinner className="h-4 w-4" /> : 'Ekle'}
                </Button>
              </form>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Dumbbell className="h-5 w-5" />
            Tüm atanmış egzersizler
          </CardTitle>
        </CardHeader>
        <CardContent>
          {plansLoading ? (
            <LoadingSpinner />
          ) : studentPlans.length === 0 ? (
            <EmptyState icon={Dumbbell} title="Henüz egzersiz yok" description="Program oluşturun veya tek egzersiz ekleyin" />
          ) : (
            <ul className="space-y-2">
              {studentPlans
                .slice()
                .sort((a, b) => {
                  const pa = a.program ?? 0;
                  const pb = b.program ?? 0;
                  if (pa !== pb) return pa - pb;
                  const ha = a.hafta ?? 0;
                  const hb = b.hafta ?? 0;
                  if (ha !== hb) return ha - hb;
                  const ga = a.gun ?? 99;
                  const gb = b.gun ?? 99;
                  if (ga !== gb) return ga - gb;
                  return (a.sira ?? 0) - (b.sira ?? 0);
                })
                .map((plan) => (
                  <li
                    key={plan.id}
                    className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50 gap-2 flex-wrap"
                  >
                    <span className="text-sm">
                      <strong>{plan.hareket_adi}</strong>
                      {plan.program_adi ? (
                        <span className="text-muted-foreground"> · {plan.program_adi}</span>
                      ) : (
                        <span className="text-muted-foreground"> · Serbest</span>
                      )}
                      {plan.hafta != null && plan.gun != null ? (
                        <span className="text-muted-foreground">
                          {' '}
                          · H{plan.hafta} {plan.gun_adi ?? `Gün ${plan.gun}`}
                        </span>
                      ) : null}
                      <span className="text-muted-foreground">
                        {' '}
                        — {plan.set_miktarı}×{plan.tekrar_miktari}
                        {plan.dinlenme_süresi ? `, ${plan.dinlenme_süresi}s` : ''}
                      </span>
                    </span>
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(plan.id)} disabled={deleteMutation.isPending}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </li>
                ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

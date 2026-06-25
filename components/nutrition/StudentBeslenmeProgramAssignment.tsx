'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mealsApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Plus, Trash2, ChevronUp, ChevronDown, Save, UtensilsCrossed } from 'lucide-react';
import { toast } from 'sonner';
import type { AntrenmanGun, FoodRecipe, GunlukBeslenmeSatirDto, OgunSlot } from '@/lib/types/api';
import { RecipeSearch } from '@/components/trainer/nutrition/RecipeSearch';

const GUNLER: { value: AntrenmanGun; label: string; short: string }[] = [
  { value: 1, label: 'Pazartesi', short: 'Pzt' },
  { value: 2, label: 'Salı', short: 'Sal' },
  { value: 3, label: 'Çarşamba', short: 'Çar' },
  { value: 4, label: 'Perşembe', short: 'Per' },
  { value: 5, label: 'Cuma', short: 'Cum' },
  { value: 6, label: 'Cumartesi', short: 'Cmt' },
  { value: 7, label: 'Pazar', short: 'Paz' },
];

const OGUN_OPTIONS: { value: OgunSlot; label: string }[] = [
  { value: 'kahvalti', label: 'Kahvaltı' },
  { value: 'ogle', label: 'Öğle yemeği' },
  { value: 'aksam', label: 'Akşam yemeği' },
  { value: 'ara_ogun', label: 'Ara öğün' },
  { value: 'ozel', label: 'Özel' },
];

function suggestedSaatForSlot(slot: OgunSlot): string {
  switch (slot) {
    case 'kahvalti':
      return '08:00';
    case 'ogle':
      return '13:00';
    case 'aksam':
      return '19:00';
    case 'ara_ogun':
      return '16:00';
    default:
      return '';
  }
}

function newRowKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type DraftRow = {
  key: string;
  gun: AntrenmanGun;
  ogun_slot: OgunSlot;
  ogun_etiket: string;
  yemek_adi: string;
  nosy_api_id: number | null;
  miktar: number;
  yeme_sekli: 'tabak' | 'kase' | 'bardak' | undefined;
  ogun_saati: string;
};

type Props = {
  studentId: number;
};

export function StudentBeslenmeProgramAssignment({ studentId }: Props) {
  const queryClient = useQueryClient();
  const [activeGun, setActiveGun] = useState<AntrenmanGun>(1);
  const [programAdi, setProgramAdi] = useState('');
  const [haftaSayisi, setHaftaSayisi] = useState(4);
  const [baslangic, setBaslangic] = useState(() => new Date().toISOString().slice(0, 10));
  const [aciklama, setAciklama] = useState('');
  const [templateRows, setTemplateRows] = useState<DraftRow[]>([]);
  const [recipePickKey, setRecipePickKey] = useState<string | null>(null);

  const { data: programs, isLoading: programsLoading } = useQuery({
    queryKey: ['beslenme-programlari', studentId],
    queryFn: () => mealsApi.getBeslenmePrograms(studentId),
  });

  const createProgramMutation = useMutation({
    mutationFn: mealsApi.createBeslenmeProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      queryClient.invalidateQueries({ queryKey: ['beslenme-programlari', studentId] });
      toast.success('Beslenme programı oluşturuldu');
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
    mutationFn: mealsApi.deleteBeslenmeProgram,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      queryClient.invalidateQueries({ queryKey: ['beslenme-programlari', studentId] });
      toast.success('Program silindi');
    },
    onError: () => toast.error('Program silinemedi'),
  });

  const addTemplateRowForGun = (gun: AntrenmanGun) => {
    const slot: OgunSlot = 'kahvalti';
    setTemplateRows((prev) => [
      ...prev,
      {
        key: newRowKey(),
        gun,
        ogun_slot: slot,
        ogun_etiket: '',
        yemek_adi: '',
        nosy_api_id: null,
        miktar: 1,
        yeme_sekli: 'tabak',
        ogun_saati: suggestedSaatForSlot(slot),
      },
    ]);
  };

  const updateRow = (key: string, patch: Partial<DraftRow>) => {
    setTemplateRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  const removeRow = (key: string) => {
    setTemplateRows((prev) => prev.filter((r) => r.key !== key));
    setRecipePickKey((k) => (k === key ? null : k));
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

  const applyRecipeToRow = (key: string, recipe: FoodRecipe) => {
    const miktar = Math.max(1, Math.round(Number(recipe.servis)) || 1);
    updateRow(key, {
      nosy_api_id: recipe.id,
      yemek_adi: recipe.yemek,
      miktar,
    });
    setRecipePickKey(null);
    toast.success('Tarif satıra uygulandı');
  };

  const buildGunlukPlan = (): GunlukBeslenmeSatirDto[] => {
    const gunluk_plan: GunlukBeslenmeSatirDto[] = [];
    for (const g of GUNLER) {
      const forDay = templateRows.filter((r) => r.gun === g.value);
      forDay.forEach((r, idx) => {
        const ogunSaat = r.ogun_saati.trim();
        gunluk_plan.push({
          gun: g.value,
          sira: idx,
          ogun_slot: r.ogun_slot,
          ogun_etiket: r.ogun_etiket.trim() || undefined,
          yemek_adi: r.yemek_adi.trim() || undefined,
          nosy_api_id: r.nosy_api_id,
          miktar: r.miktar,
          yeme_sekli: r.yeme_sekli ?? null,
          ogun_saati: ogunSaat || null,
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
      toast.error('Şablonda en az bir günde öğün ekleyin');
      return;
    }
    for (const row of templateRows) {
      const hasName = row.yemek_adi.trim().length > 0;
      const hasNosy = row.nosy_api_id != null;
      if (!hasName && !hasNosy) {
        toast.error('Her satırda yemek adı veya tarif (Nosy) gerekli');
        return;
      }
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

  const programCount = programs?.length ?? 0;

  return (
    <div className="space-y-6">
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UtensilsCrossed className="h-5 w-5" />
            Beslenme programları
            {programCount > 0 ? (
              <span className="text-sm font-normal text-muted-foreground">({programCount})</span>
            ) : null}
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
                      if (confirm(`“${p.adi}” programını ve tüm haftalık öğün satırlarını silmek istiyor musunuz?`)) {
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
            Yeni beslenme programı
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProgram} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2 sm:col-span-2">
                <Label>Program adı</Label>
                <Input
                  value={programAdi}
                  onChange={(e) => setProgramAdi(e.target.value)}
                  placeholder="Örn. Yağ yakımı – haftalık menü"
                  required
                />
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

            <div>
              <Label className="mb-2 block">Haftalık şablon (bir hafta; tüm haftalara çoğaltılır)</Label>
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
                        <p className="text-sm text-muted-foreground">Bu gün için henüz öğün yok.</p>
                      ) : (
                        <ul className="space-y-3">
                          {rowsThis.map((row) => (
                            <li
                              key={row.key}
                              className="flex flex-col gap-3 p-3 rounded-lg border border-border/60 bg-muted/20"
                            >
                              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="space-y-2">
                                  <Label className="text-xs">Öğün tipi</Label>
                                  <Select
                                    value={row.ogun_slot}
                                    onValueChange={(v) => {
                                      const slot = v as OgunSlot;
                                      updateRow(row.key, {
                                        ogun_slot: slot,
                                        ogun_saati: suggestedSaatForSlot(slot),
                                      });
                                    }}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {OGUN_OPTIONS.map((o) => (
                                        <SelectItem key={o.value} value={o.value}>
                                          {o.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                {row.ogun_slot === 'ozel' ? (
                                  <div className="space-y-2 sm:col-span-2">
                                    <Label className="text-xs">Özel etiket</Label>
                                    <Input
                                      value={row.ogun_etiket}
                                      onChange={(e) => updateRow(row.key, { ogun_etiket: e.target.value })}
                                      placeholder="Örn. Öğle arası"
                                    />
                                  </div>
                                ) : null}
                                <div className="space-y-2">
                                  <Label className="text-xs">Öğün saati</Label>
                                  <Input
                                    type="time"
                                    value={row.ogun_saati}
                                    onChange={(e) => updateRow(row.key, { ogun_saati: e.target.value })}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs">Miktar</Label>
                                  <Input
                                    type="number"
                                    min={1}
                                    step={1}
                                    value={row.miktar}
                                    onChange={(e) =>
                                      updateRow(row.key, { miktar: parseInt(e.target.value, 10) || 1 })
                                    }
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs">Yeme şekli</Label>
                                  <Select
                                    value={row.yeme_sekli ?? 'tabak'}
                                    onValueChange={(v) =>
                                      updateRow(row.key, { yeme_sekli: v as 'tabak' | 'kase' | 'bardak' })
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="tabak">Tabak</SelectItem>
                                      <SelectItem value="kase">Kase</SelectItem>
                                      <SelectItem value="bardak">Bardak</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs">Yemek adı (veya aşağıdan tarif seçin)</Label>
                                <Input
                                  value={row.yemek_adi}
                                  onChange={(e) => updateRow(row.key, { yemek_adi: e.target.value, nosy_api_id: null })}
                                  placeholder="Manuel isim veya Nosy tarif"
                                />
                              </div>
                              <div className="flex flex-wrap gap-2 items-center">
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setRecipePickKey((k) => (k === row.key ? null : row.key))}
                                >
                                  {recipePickKey === row.key ? 'Tarif aramayı kapat' : 'Tarif ara (Nosy)'}
                                </Button>
                                <div className="flex gap-1 ml-auto">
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
                              </div>
                              {recipePickKey === row.key ? (
                                <div className="pt-2 border-t border-border/50">
                                  <RecipeSearch onSelectRecipe={(r) => applyRecipeToRow(row.key, r)} />
                                </div>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                      <Button type="button" variant="secondary" onClick={() => addTemplateRowForGun(g.value)}>
                        <Plus className="h-4 w-4 mr-1" />
                        Bu güne öğün ekle
                      </Button>
                    </TabsContent>
                  );
                })}
              </Tabs>
            </div>

            <Button type="submit" disabled={createProgramMutation.isPending}>
              {createProgramMutation.isPending ? <LoadingSpinner className="h-4 w-4" /> : 'Programı kaydet'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

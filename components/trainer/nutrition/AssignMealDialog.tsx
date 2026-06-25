'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FoodRecipe } from '@/lib/types/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mealsApi } from '@/lib/api';
import { toast } from 'sonner';

const assignMealSchema = z.object({
  miktar: z.number().int().positive('Miktar pozitif bir sayı olmalıdır'),
  yeme_sekli: z.enum(['tabak', 'kase', 'bardak']).optional(),
  ogun_saati: z.string().optional(), // HH:MM - 1 saat önce hatırlatma gider
});

type AssignMealForm = z.infer<typeof assignMealSchema>;

interface AssignMealDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipe: FoodRecipe | null;
  studentId: number;
}

export function AssignMealDialog({ open, onOpenChange, recipe, studentId }: AssignMealDialogProps) {
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<AssignMealForm>({
    resolver: zodResolver(assignMealSchema),
    defaultValues: {
      miktar: 1,
    },
  });

  // Dialog açıldığında formu sıfırla
  useEffect(() => {
    if (open) {
      reset({
        miktar: 1,
        yeme_sekli: undefined,
        ogun_saati: undefined,
      });
    }
  }, [open, reset]);

  const assignMutation = useMutation({
    mutationFn: async (data: AssignMealForm) => {
      if (!recipe) {
        throw new Error('Tarif seçilmedi');
      }

      const payload = {
        ogrenci: studentId,
        nosy_api_id: recipe.id,
        yemek_adi: recipe.yemek ?? undefined,
        miktar: data.miktar,
        yeme_sekli: data.yeme_sekli,
        ogun_saati: data.ogun_saati || undefined,
      };

      return mealsApi.assignRecipeToStudent(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals', studentId] });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      toast.success('Yemek başarıyla atandı');
      onOpenChange(false);
    },
    onError: (error: unknown) => {
      const res = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: Record<string, unknown> } }).response?.data
        : null;
      const detail = res && typeof res.detail === 'string' ? res.detail : null;
      const ogrenciMsg = res && Array.isArray((res as { ogrenci?: string[] }).ogrenci)
        ? (res as { ogrenci: string[] }).ogrenci[0]
        : null;
      const nosyMsg = res && Array.isArray((res as { nosy_api_id?: string[] }).nosy_api_id)
        ? (res as { nosy_api_id: string[] }).nosy_api_id[0]
        : null;
      console.error('Beslenme atama hatası:', error, res);
      toast.error(detail || ogrenciMsg || nosyMsg || 'Yemek atanamadı');
    },
  });

  const onSubmit = (data: AssignMealForm) => {
    assignMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Yemek Atama</DialogTitle>
          <DialogDescription>
            {recipe ? (
              <>
                <strong>{recipe.yemek}</strong> tarifini öğrenciye atayın
              </>
            ) : (
              'Tarif seçilmedi'
            )}
          </DialogDescription>
        </DialogHeader>

        {recipe && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="miktar">Miktar *</Label>
              <Input
                id="miktar"
                type="number"
                min="1"
                {...register('miktar', {
                  valueAsNumber: true,
                })}
                placeholder="Miktar girin"
              />
              {errors.miktar && (
                <p className="text-sm text-destructive">{errors.miktar.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="ogun_saati">Öğün saati (opsiyonel)</Label>
              <Input
                id="ogun_saati"
                type="time"
                {...register('ogun_saati')}
              />
              <p className="text-xs text-muted-foreground">Girilirse öğün saatinden 1 saat önce hatırlatma bildirimi gider.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="yeme_sekli">Yeme Şekli</Label>
              <Select
                onValueChange={(value) => setValue('yeme_sekli', value as 'tabak' | 'kase' | 'bardak', { shouldValidate: true })}
                defaultValue={watch('yeme_sekli')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Yeme şekli seçin (opsiyonel)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tabak">Tabak</SelectItem>
                  <SelectItem value="kase">Kase</SelectItem>
                  <SelectItem value="bardak">Bardak</SelectItem>
                </SelectContent>
              </Select>
              {errors.yeme_sekli && (
                <p className="text-sm text-destructive">{errors.yeme_sekli.message}</p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={assignMutation.isPending}
              >
                İptal
              </Button>
              <Button
                type="submit"
                disabled={assignMutation.isPending}
                className="bg-primary hover:bg-primary/90"
              >
                {assignMutation.isPending ? 'Atanıyor...' : 'Ata'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}


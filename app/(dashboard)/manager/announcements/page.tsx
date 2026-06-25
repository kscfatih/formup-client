'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi, trainerApi, studentApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { toast } from 'sonner';
import { Megaphone, Send, Users, GraduationCap } from 'lucide-react';

export default function ManagerAnnouncementsPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);

  const { data: trainers, isLoading: trainersLoading } = useQuery({
    queryKey: ['trainers'],
    queryFn: trainerApi.getAll,
  });
  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['students'],
    queryFn: studentApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: (data: { bildirim_baslik: string; bildirim_icerik: string; users: number[]; gönderim_tarihi: string }) =>
      notificationsApi.create({
        ...data,
        yayinlanma_durumu: true,
        ogrenci_gorebilsin: true,
        hedef_kitle: 'ozel_liste',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      setTitle('');
      setContent('');
      setSelectedUserIds([]);
      toast.success('Duyuru gönderildi. Seçilen eğitmen ve üyelere bildirim iletildi.');
    },
    onError: (err: { response?: { data?: { detail?: string } } }) => {
      const msg = err?.response?.data?.detail || 'Duyuru gönderilemedi.';
      toast.error(msg);
    },
  });

  const toggleUser = (userId: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const selectAllTrainers = () => {
    if (!trainers) return;
    const ids = trainers.map((t) => t.user);
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return Array.from(next);
    });
  };
  const selectAllStudents = () => {
    if (!students) return;
    const ids = students.map((s) => s.user);
    setSelectedUserIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return Array.from(next);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Duyuru başlığı girin.');
      return;
    }
    if (!content.trim()) {
      toast.error('Duyuru içeriği girin.');
      return;
    }
    if (selectedUserIds.length === 0) {
      toast.error('En az bir eğitmen veya üye seçin.');
      return;
    }
    createMutation.mutate({
      bildirim_baslik: title.trim(),
      bildirim_icerik: content.trim(),
      users: selectedUserIds,
      gönderim_tarihi: new Date().toISOString(),
    });
  };

  const isLoading = trainersLoading || studentsLoading;

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Duyuru Gönder</h1>
        <p className="text-muted-foreground">
          Eğitmen ve üyelere bildirim gönderin. Seçilen kişilere uygulama içi bildirim ve PWA push bildirimi iletilir.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              Yeni Duyuru
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Duyuru Başlığı</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Salı günü kapalıyız"
                maxLength={100}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">İçerik</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Duyuru metnini yazın..."
                rows={4}
                className="resize-none"
              />
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <Label>Hedef Kitle (Eğitmen ve Üyeler)</Label>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={selectAllTrainers}>
                    Tüm Eğitmenler
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={selectAllStudents}>
                    Tüm Üyeler
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-lg border p-3 space-y-2 max-h-48 overflow-y-auto">
                  <div className="flex items-center gap-2 font-medium text-sm">
                    <GraduationCap className="h-4 w-4" />
                    Eğitmenler
                  </div>
                  {(trainers || []).map((t) => (
                    <label key={t.id} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={selectedUserIds.includes(t.user)}
                        onCheckedChange={() => toggleUser(t.user)}
                      />
                      <span className="text-sm truncate">
                        {t.user_info?.first_name} {t.user_info?.last_name}
                      </span>
                    </label>
                  ))}
                </div>
                <div className="rounded-lg border p-3 space-y-2 max-h-48 overflow-y-auto">
                  <div className="flex items-center gap-2 font-medium text-sm">
                    <Users className="h-4 w-4" />
                    Üyeler
                  </div>
                  {(students || []).map((s) => (
                    <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={selectedUserIds.includes(s.user)}
                        onCheckedChange={() => toggleUser(s.user)}
                      />
                      <span className="text-sm truncate">
                        {s.user_info?.first_name} {s.user_info?.last_name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {selectedUserIds.length} kişi seçildi
              </p>
            </div>

            <Button type="submit" disabled={createMutation.isPending} className="w-full sm:w-auto">
              {createMutation.isPending ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Duyuru Gönder
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

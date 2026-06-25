import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { UserProfile } from '@/lib/types/api';
import { useMemo } from 'react';
import { EditProfileDialog } from './EditProfileDialog';
import { Pencil } from 'lucide-react';

interface ProfileOverviewProps {
  profile: UserProfile | null;
  roleLabel: string;
  isRefreshing: boolean;
  onRefresh: () => void;
  onLogout: () => Promise<void>;
  error?: boolean;
}

export function ProfileOverview({
  profile,
  roleLabel,
  isRefreshing,
  onRefresh,
  onLogout,
  error,
}: ProfileOverviewProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);

  const initials = useMemo(() => {
    if (!profile?.profile) return 'U';
    const { ad, soyad } = profile.profile;
    return `${ad?.[0] || ''}${soyad?.[0] || ''}`.toUpperCase();
  }, [profile?.profile]);

  const salons =
    profile?.profile?.salonlar ||
    (profile?.profile?.salon ? [profile.profile.salon] : []);

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-1">Profil</h1>
            <p className="text-muted-foreground">
              Hesap ve rol bilgilerinizi görüntüleyin.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditOpen(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Düzenle
            </Button>
            <Button variant="outline" onClick={onRefresh} disabled={isRefreshing}>
              Profili yenile
            </Button>
            <Button variant="destructive" onClick={onLogout}>
              Çıkış yap
            </Button>
          </div>
        </div>

        {error && (
          <Card className="border-destructive/40 bg-destructive/5">
            <CardContent className="pt-4 text-sm text-destructive">
              Profil bilgileri çekilirken bir hata oluştu. Lütfen tekrar deneyin.
            </CardContent>
          </Card>
        )}

        <Card className="border-border/50">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2 border-primary">
                <AvatarFallback className="bg-primary/20 text-primary font-semibold text-lg">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-xl font-semibold">
                  {profile.profile?.ad} {profile.profile?.soyad}
                </p>
                <p className="text-sm text-muted-foreground">{profile.phone_number || '—'}</p>
              </div>
            </div>
            <Badge variant="secondary" className="capitalize w-fit">
              {roleLabel || 'Rol tanımsız'}
            </Badge>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <InfoRow label="E-posta" value={profile.profile?.email || '—'} />
            <InfoRow label="Telefon" value={profile.phone_number || '—'} />
            <InfoRow
              label="Salon"
              value={
                salons && salons.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {salons.map((salon) => (
                      <Badge key={salon} variant="outline">
                        {salon}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  '—'
                )
              }
            />
            <InfoRow label="Rol" value={roleLabel || '—'} />
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Ek Bilgiler</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <InfoRow
              label="Üyelik Paketi"
              value={profile.profile?.uyelik_paketi || '—'}
            />
            <InfoRow
              label="Eğitim Alanı"
              value={profile.profile?.egitim_alani || '—'}
            />
          </CardContent>
        </Card>
      </div>

      <EditProfileDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        profile={profile}
      />
    </>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border/40 p-3 bg-muted/30">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}


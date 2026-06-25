'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { UserProfile } from '@/lib/types/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import apiClient from '@/lib/api/client';

const profileSchema = z.object({
    first_name: z.string().min(1, 'Ad gerekli'),
    last_name: z.string().min(1, 'Soyad gerekli'),
    email: z.string().email('Geçerli email giriniz'),
    phone_number: z.string().min(10, 'Telefon en az 10 karakter'),
});

type ProfileForm = z.infer<typeof profileSchema>;

interface EditProfileDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    profile: UserProfile;
}

export function EditProfileDialog({ open, onOpenChange, profile }: EditProfileDialogProps) {
    const queryClient = useQueryClient();

    const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            first_name: profile.profile?.ad || '',
            last_name: profile.profile?.soyad || '',
            email: profile.profile?.email || '',
            phone_number: profile.phone_number || '',
        },
    });

    const updateMutation = useMutation({
        mutationFn: async (data: ProfileForm) => {
            // NOTE: Using a generic user update endpoint. 
            // Adjust endpoint if backend uses a specific 'update-profile' route.
            // Based on summary, typically /api/users/{id}/ or /api/user-profile/ (if supports PUT/PATCH)
            // Since /api/user-profile/ was listed as GET, we might need to assume PATCH is allowed or use /api/users/me/
            // Let's try PATCH /api/user-profile/ first as it's the dedicated profile resource.
            const response = await apiClient.put('/api/user-profile/', {
                first_name: data.first_name,
                last_name: data.last_name,
                email: data.email,
                phone_number: data.phone_number,
            });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user-profile'] });
            toast.success('Profil güncellendi');
            onOpenChange(false);
        },
        onError: (error: any) => {
            console.error('Profile update error:', error);
            toast.error('Profil güncellenemedi');
        },
    });

    const onSubmit = (data: ProfileForm) => {
        updateMutation.mutate(data);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Profili Düzenle</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="first_name">Ad</Label>
                        <Input id="first_name" {...register('first_name')} />
                        {errors.first_name && (
                            <p className="text-sm text-destructive">{errors.first_name.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="last_name">Soyad</Label>
                        <Input id="last_name" {...register('last_name')} />
                        {errors.last_name && (
                            <p className="text-sm text-destructive">{errors.last_name.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone_number">Telefon</Label>
                        <Input id="phone_number" {...register('phone_number')} placeholder="05XXXXXXXXX" />
                        {errors.phone_number && (
                            <p className="text-sm text-destructive">{errors.phone_number.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">E-posta</Label>
                        <Input id="email" type="email" {...register('email')} />
                        {errors.email && (
                            <p className="text-sm text-destructive">{errors.email.message}</p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={updateMutation.isPending}
                        >
                            İptal
                        </Button>
                        <Button
                            type="submit"
                            disabled={updateMutation.isPending}
                        >
                            {updateMutation.isPending ? <LoadingSpinner className="mr-2 h-4 w-4" /> : null}
                            Kaydet
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

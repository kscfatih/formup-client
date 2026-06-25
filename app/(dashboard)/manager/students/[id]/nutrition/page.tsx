'use client';

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentApi, mealsApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { RecipeSearch } from '@/components/trainer/nutrition/RecipeSearch';
import { AssignMealDialog } from '@/components/trainer/nutrition/AssignMealDialog';
import { FoodRecipe } from '@/lib/types/api';
import { UtensilsCrossed, Calendar, User, Trash2, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { DeleteConfirmDialog } from '@/components/manager/DeleteConfirmDialog';
import { StudentBeslenmeProgramAssignment } from '@/components/nutrition/StudentBeslenmeProgramAssignment';

export default function ManagerStudentNutritionPage() {
    const params = useParams();
    const studentId = parseInt(params.id as string);

    const [selectedRecipe, setSelectedRecipe] = useState<FoodRecipe | null>(null);
    const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
    const [mealToDelete, setMealToDelete] = useState<number | null>(null);
    const queryClient = useQueryClient();

    // Öğrenci bilgilerini çek
    const { data: student, isLoading: studentLoading } = useQuery({
        queryKey: ['student', studentId],
        queryFn: () => studentApi.getById(studentId),
    });

    // Tüm yemekleri çek (backend eğitmenin sadece kendi öğrencilerinin yemeklerini döndürür, manager için de aynısı olacak şekilde ayarlandı)
    const { data: allMeals, isLoading: mealsLoading } = useQuery({
        queryKey: ['meals'],
        queryFn: mealsApi.getAll,
    });

    // Bu öğrenciye ait yemekleri filtrele
    const studentMeals = useMemo(() => {
        if (!allMeals || !studentId) return [];
        return allMeals.filter((meal) => meal.ogrenci === studentId);
    }, [allMeals, studentId]);

    // Atama olanlar ve log olanlar ayrı gösterilebilir
    const assignedMeals = useMemo(() => {
        return studentMeals.filter((meal) => meal.is_assignment);
    }, [studentMeals]);

    const mealLogs = useMemo(() => {
        return studentMeals.filter((meal) => !meal.is_assignment);
    }, [studentMeals]);

    // İstatistikler
    const stats = useMemo(() => {
        const totalAssigned = assignedMeals.length;
        const consumed = assignedMeals.filter((meal) => meal.tuketildi_mi).length;
        const pending = totalAssigned - consumed;
        const totalLogs = mealLogs.length;

        return {
            totalAssigned,
            consumed,
            pending,
            totalLogs,
        };
    }, [assignedMeals, mealLogs]);

    const handleRecipeSelect = (recipe: FoodRecipe) => {
        setSelectedRecipe(recipe);
        setIsAssignDialogOpen(true);
    };

    const deleteMealMutation = useMutation({
        mutationFn: (mealId: number) => mealsApi.delete(mealId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meals'] });
            toast.success('Yemek başarıyla silindi');
            setMealToDelete(null);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.detail || 'Yemek silinemedi');
        },
    });

    const handleDeleteMeal = (mealId: number) => {
        deleteMealMutation.mutate(mealId);
    };

    if (studentLoading || mealsLoading) return <LoadingSpinner />;

    if (!student) {
        return (
            <EmptyState
                icon={User}
                title="Öğrenci bulunamadı"
                description="Bu öğrenci size atanmamış olabilir"
            />
        );
    }

    return (
        <div className="space-y-6 pb-6">
            <div>
                <h1 className="text-3xl font-bold mb-2">Beslenme Yönetimi</h1>
                <p className="text-muted-foreground">
                    {student.user_info.first_name} {student.user_info.last_name} - Beslenme Programı
                </p>
            </div>

            {/* İstatistikler */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Toplam Atanan
                        </CardTitle>
                        <UtensilsCrossed className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalAssigned}</div>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Tüketilen
                        </CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-500">{stats.consumed}</div>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Bekleyen
                        </CardTitle>
                        <Calendar className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-500">{stats.pending}</div>
                    </CardContent>
                </Card>
                <Card className="border-border/50">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Yemek Logları
                        </CardTitle>
                        <UtensilsCrossed className="h-4 w-4 text-accent" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalLogs}</div>
                    </CardContent>
                </Card>
            </div>

            <StudentBeslenmeProgramAssignment studentId={studentId} />

            <Tabs defaultValue="assign" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="assign">Yemek Ata</TabsTrigger>
                    <TabsTrigger value="assigned">Atanan Yemekler</TabsTrigger>
                    <TabsTrigger value="logs">Yemek Logları</TabsTrigger>
                </TabsList>

                <TabsContent value="assign" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Tarif Ara ve Ata</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <RecipeSearch onSelectRecipe={handleRecipeSelect} />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="assigned" className="space-y-4">
                    {assignedMeals.length === 0 ? (
                        <EmptyState
                            icon={UtensilsCrossed}
                            title="Henüz atanan yemek yok"
                            description="Yukarıdaki 'Yemek Ata' sekmesinden öğrenciye yemek atayabilirsiniz"
                        />
                    ) : (
                        <div className="grid gap-4">
                            {assignedMeals.map((meal) => (
                                <Card key={meal.id} className="border-border/50">
                                    <CardContent className="pt-6">
                                        <div className="flex items-start justify-between">
                                            <div className="space-y-2 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-semibold text-lg">{meal.yemek_adi}</h3>
                                                    <Badge className="bg-primary/20 text-primary">Atama</Badge>
                                                    {meal.tuketildi_mi && (
                                                        <Badge className="bg-green-500/20 text-green-500 flex items-center gap-1">
                                                            <CheckCircle className="h-3 w-3" />
                                                            Tüketildi
                                                        </Badge>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                                    <span>{meal.miktar} {meal.yeme_sekli || 'porsiyon'}</span>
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
                                                                <span
                                                                    key={idx}
                                                                    className="text-xs bg-muted px-2 py-1 rounded-md"
                                                                >
                                                                    {deger.deger}: {deger.miktar} {deger.tip}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {meal.assigned_by_adi && (
                                                    <p className="text-xs text-muted-foreground pt-1">
                                                        Atayan: {meal.assigned_by_adi}
                                                    </p>
                                                )}
                                            </div>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => setMealToDelete(meal.id)}
                                                className="ml-4"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="logs" className="space-y-4">
                    {mealLogs.length === 0 ? (
                        <EmptyState
                            icon={UtensilsCrossed}
                            title="Henüz yemek logu yok"
                            description="Öğrenci henüz yemek girişi yapmamış"
                        />
                    ) : (
                        <div className="grid gap-4">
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
                                                    <span>{meal.miktar} {meal.yeme_sekli || 'porsiyon'}</span>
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
                                                                <span
                                                                    key={idx}
                                                                    className="text-xs bg-muted px-2 py-1 rounded-md"
                                                                >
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

            <AssignMealDialog
                open={isAssignDialogOpen}
                onOpenChange={setIsAssignDialogOpen}
                recipe={selectedRecipe}
                studentId={studentId}
            />

            <DeleteConfirmDialog
                open={mealToDelete !== null}
                onOpenChange={(open) => !open && setMealToDelete(null)}
                onConfirm={() => mealToDelete && handleDeleteMeal(mealToDelete)}
                title="Yemeği Sil"
                description="Bu yemeği silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
            />
        </div>
    );
}

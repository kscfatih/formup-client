'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { foodApi } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { EmptyState } from '@/components/shared/EmptyState';
import { Search, UtensilsCrossed, Clock } from 'lucide-react';

export default function FoodRecipesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['food-categories'],
    queryFn: foodApi.getCategories,
  });

  const { data: recipes, isLoading: recipesLoading } = useQuery({
    queryKey: ['food-recipes', searchTerm, page, selectedCategory],
    queryFn: () => foodApi.searchRecipes(searchTerm || undefined, page, selectedCategory || undefined),
    enabled: true,
  });

  const handleSearch = () => {
    setPage(1);
  };

  if (categoriesLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Yemek Tarifleri</h1>
        <p className="text-muted-foreground">Sağlıklı tarifler keşfedin</p>
      </div>

      <div className="space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder="Tarif ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button onClick={handleSearch} className="bg-primary hover:bg-primary/90">
            <Search className="h-4 w-4" />
          </Button>
        </div>

        <Select value={selectedCategory || "all"} onValueChange={(value) => setSelectedCategory(value === "all" ? "" : value)}>
          <SelectTrigger>
            <SelectValue placeholder="Kategori seç" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tümü</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={cat.kategori}>
                {cat.kategori}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {recipesLoading ? (
        <LoadingSpinner />
      ) : !recipes?.data || recipes.data.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="Tarif bulunamadı"
          description="Arama kriterlerinizi değiştirip tekrar deneyin"
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recipes.data.map((recipe) => {
              const images = Array.isArray(recipe.resimler) 
                ? recipe.resimler 
                : typeof recipe.resimler === 'string' 
                  ? [recipe.resimler] 
                  : [];

              return (
                <Card key={recipe.id} className="border-border/50 hover:border-primary/30 transition-all overflow-hidden group">
                  {images[0] && (
                    <div className="aspect-video overflow-hidden bg-muted">
                      <img
                        src={images[0]}
                        alt={recipe.yemek}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                  )}
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-semibold text-lg line-clamp-1">{recipe.yemek}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{recipe.aciklama}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-border/50">
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Clock className="h-3 w-3 mr-1" />
                        {recipe.hazirlikSuresi + recipe.pisirmeSuresi} dk
                      </div>
                      <span className="text-xs px-2 py-1 rounded bg-primary/20 text-primary">
                        {recipe.kategori}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {recipes.pagination && recipes.pagination.last_page > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Önceki
              </Button>
              <span className="flex items-center px-4 text-sm text-muted-foreground">
                Sayfa {page} / {recipes.pagination.last_page}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= recipes.pagination.last_page}
              >
                Sonraki
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}



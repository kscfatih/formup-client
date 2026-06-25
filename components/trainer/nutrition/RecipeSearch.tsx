'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { foodApi } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import { FoodRecipe } from '@/lib/types/api';
import { RecipeCard } from './RecipeCard';

interface RecipeSearchProps {
  onSelectRecipe: (recipe: FoodRecipe) => void;
}

export function RecipeSearch({ onSelectRecipe }: RecipeSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['food-categories'],
    queryFn: foodApi.getCategories,
  });

  const [hasSearched, setHasSearched] = useState(false);

  const { data: recipes, isLoading: recipesLoading, refetch } = useQuery({
    queryKey: ['food-recipes-search', searchTerm, page, selectedCategory],
    queryFn: () => foodApi.searchRecipes(searchTerm || undefined, page, selectedCategory || undefined),
    enabled: hasSearched && !!searchTerm.trim(),
  });

  const handleSearch = () => {
    if (searchTerm.trim()) {
      setPage(1);
      setHasSearched(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Tarif ara (örn: tavuk, pilav, salata)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch();
            }
          }}
          className="flex-1"
        />
        <Button 
          onClick={handleSearch} 
          disabled={!searchTerm.trim() || recipesLoading}
          className="bg-primary hover:bg-primary/90"
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {categories && categories.length > 0 && (
        <Select value={selectedCategory || "all"} onValueChange={(value) => {
          setSelectedCategory(value === "all" ? "" : value);
          setPage(1);
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Kategori seç (opsiyonel)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tümü</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.kategori}>
                {cat.kategori}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {recipesLoading && (
        <div className="text-center py-8 text-muted-foreground">Aranıyor...</div>
      )}

      {recipes && recipes.data && recipes.data.length > 0 && (
        <div className="space-y-4">
          <div className="text-sm text-muted-foreground">
            {recipes.pagination ? (
              <span>
                {recipes.pagination.from}-{recipes.pagination.to} / {recipes.pagination.total} sonuç
              </span>
            ) : (
              <span>{recipes.data.length} sonuç bulundu</span>
            )}
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recipes.data.map((recipe) => (
              <RecipeCard 
                key={recipe.id} 
                recipe={recipe} 
                onSelect={() => onSelectRecipe(recipe)}
              />
            ))}
          </div>

          {recipes.pagination && recipes.pagination.last_page > 1 && (
            <div className="flex gap-2 justify-center">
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
                onClick={() => setPage((p) => Math.min(recipes.pagination!.last_page, p + 1))}
                disabled={page === recipes.pagination!.last_page}
              >
                Sonraki
              </Button>
            </div>
          )}
        </div>
      )}

      {recipes && recipes.data && recipes.data.length === 0 && searchTerm && (
        <div className="text-center py-8 text-muted-foreground">
          Aradığınız kriterlere uygun tarif bulunamadı.
        </div>
      )}
    </div>
  );
}



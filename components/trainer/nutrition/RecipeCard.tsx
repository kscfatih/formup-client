'use client';

import { Button } from '@/components/ui/button';
import { FoodRecipe } from '@/lib/types/api';
import { Clock } from 'lucide-react';

interface RecipeCardProps {
  recipe: FoodRecipe;
  onSelect: () => void;
}

export function RecipeCard({ recipe, onSelect }: RecipeCardProps) {
  const imageUrl = Array.isArray(recipe.resimler) 
    ? recipe.resimler[0] 
    : recipe.resimler;

  const totalTime = (recipe.hazirlikSuresi || 0) + (recipe.pisirmeSuresi || 0);

  return (
    <div className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow bg-card">
      {imageUrl && (
        <div className="aspect-video bg-muted relative overflow-hidden">
          <img
            src={imageUrl}
            alt={recipe.yemek}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      )}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-lg mb-1">{recipe.yemek}</h3>
          {recipe.aciklama && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {recipe.aciklama}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {totalTime > 0 && (
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{totalTime} dk</span>
            </div>
          )}
          {recipe.servis > 0 && (
            <span>{recipe.servis} porsiyon</span>
          )}
          {recipe.zorluk && (
            <span className="capitalize">{recipe.zorluk.toLowerCase()}</span>
          )}
        </div>

        {recipe.ogunler && recipe.ogunler.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {recipe.ogunler.slice(0, 3).map((ogun, idx) => (
              <span
                key={idx}
                className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-md"
              >
                {ogun}
              </span>
            ))}
          </div>
        )}

        <Button onClick={onSelect} className="w-full mt-2">
          Öğrenciye Ata
        </Button>
      </div>
    </div>
  );
}





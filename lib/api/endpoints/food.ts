import apiClient from '../client';
import { FoodRecipe, FoodCategory, FoodRecipesResponse } from '@/lib/types/api';

export const foodApi = {
  getCategories: async (): Promise<FoodCategory[]> => {
    const response = await apiClient.get<{ status: string; data: FoodCategory[] }>('/api/food-recipes/categories/');
    return response.data.data;
  },

  searchRecipes: async (query?: string, page: number = 1, category?: string): Promise<FoodRecipesResponse> => {
    const params: Record<string, string | number> = { page };
    if (query) params.q = query;
    if (category) params.category = category;

    const response = await apiClient.get<FoodRecipesResponse>('/api/food-recipes/search/', { params });
    return response.data;
  },

  getRecipesByCategory: async (category: string, page: number = 1): Promise<FoodRecipesResponse> => {
    const response = await apiClient.get<FoodRecipesResponse>(`/api/food-recipes/category/${category}/`, {
      params: { page },
    });
    return response.data;
  },

  getRecipeDetail: async (recipeId: number): Promise<FoodRecipe> => {
    const response = await apiClient.get<{ status: string; data: FoodRecipe }>(`/api/food-recipes/${recipeId}/`);
    return response.data.data;
  },

  getPopularRecipes: async (limit: number = 10): Promise<FoodRecipesResponse> => {
    const response = await apiClient.get<FoodRecipesResponse>('/api/food-recipes/popular/', {
      params: { limit },
    });
    return response.data;
  },

  clearCache: async (cacheType?: 'all' | 'categories' | 'recipes'): Promise<void> => {
    await apiClient.post('/api/food-recipes/clear-cache/', { cache_type: cacheType });
  },

  getCacheStats: async (): Promise<any> => {
    const response = await apiClient.get('/api/food-recipes/cache-stats/');
    return response.data;
  },
};



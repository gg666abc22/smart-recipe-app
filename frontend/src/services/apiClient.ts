const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
import type { CookingPreferences, Recipe } from '../types/recipe';

export async function recognizeIngredients(
  images: { mimeType: string; base64: string }[]
): Promise<{ ingredients: { name: string; quantity: string }[]; notes?: string }> {
 const res = await fetch(`${API_BASE}/api/ingredients/recognize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ images }),
  });
  if (!res.ok) throw new Error('食材辨識失敗');
  return res.json();
}

export async function suggestIngredients(
  style: string
): Promise<{ ingredients: { name: string; quantity: string }[] }> {
  const res = await fetch(`${API_BASE}/api/ingredients/suggest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ style }),
  });
  if (!res.ok) throw new Error('AI 推薦食材失敗');
  return res.json();
}

export async function generateRecipe(payload: {
  ingredients: { name: string; quantity: string }[];
  seasonings: string[];
  preferences: CookingPreferences;
  excludeTitle?: string;
}): Promise<Omit<Recipe, 'id' | 'createdAt'>> {
  const res = await fetch(`${API_BASE}/api/recipes/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('食譜生成失敗');
  return res.json();
}

export interface YouTubeVideo {
  videoId: string;
  title: string;
  channelTitle: string;
}

export interface NearbyRestaurant {
  id: string;
  name: string;
  category: string;
  openingHours: string;
  openStatus: 'open' | 'closed' | 'unknown';
  lat: number;
  lng: number;
}

export async function fetchNearbyRestaurants(
  lat: number,
  lng: number,
  radius: number
): Promise<{ serverTime: string; restaurants: NearbyRestaurant[] }> {
  const res = await fetch(
    `${API_BASE}/api/restaurants/nearby?lat=${lat}&lng=${lng}&radius=${radius}`
  );
  if (!res.ok) throw new Error('查詢附近店家失敗');
  return res.json();
}
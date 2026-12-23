export interface IngredientItem {
  id: string;
  name: string;
  quantity: string;
  baseQuantity?: string; // 用於記錄 1 人份原始數量，方便隨人數換算
  source: 'ai_vision' | 'ai_suggest' | 'manual';
}

export interface CookingPreferences {
  servings: number;
  appliances: string[];
  dietaryRestrictions: string[];
  maxTimeMinutes: number | null;
  modelPreference?: 'gemma-4-31b-it' | 'gemma-4-26b-a4b-it';
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  servings: number;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  difficulty: '簡單' | '中等' | '進階';
  appliancesUsed: string[];
  ingredients: {
    name: string;
    amount: string;
    fromUser: boolean;
  }[];
  steps: {
    stepNumber: number;
    instruction: string;
    appliance: string;
    durationMinutes: number;
  }[];
  tips: string;
  createdAt: string;
}
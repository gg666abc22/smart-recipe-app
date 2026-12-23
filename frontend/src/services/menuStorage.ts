import type { Recipe } from '../types/recipe';

const MENUS_KEY = 'smart_recipe_saved_menus';
const PREFS_KEY = 'smart_recipe_user_prefs';

export interface UserSavedPrefs {
  customAppliances: string[];
  dietaryRestrictions: string[];
}

export const menuStorage = {
  getAll(): Recipe[] {
    try {
      const raw = localStorage.getItem(MENUS_KEY);
      return raw ? (JSON.parse(raw) as Recipe[]) : [];
    } catch {
      return [];
    }
  },

  save(recipe: Recipe): Recipe[] {
    const list = this.getAll();
    const exists = list.some((item) => item.id === recipe.id);
    const updated = exists ? list : [recipe, ...list];
    localStorage.setItem(MENUS_KEY, JSON.stringify(updated));
    return updated;
  },

  remove(id: string): Recipe[] {
    const updated = this.getAll().filter((item) => item.id !== id);
    localStorage.setItem(MENUS_KEY, JSON.stringify(updated));
    return updated;
  },

  getUserPrefs(): UserSavedPrefs {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      return raw
        ? (JSON.parse(raw) as UserSavedPrefs)
        : { customAppliances: [], dietaryRestrictions: [] };
    } catch {
      return { customAppliances: [], dietaryRestrictions: [] };
    }
  },

  saveUserPrefs(prefs: UserSavedPrefs): void {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  },
};
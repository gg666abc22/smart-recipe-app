import { useEffect, useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { IngredientEditor } from './components/IngredientEditor';
import { CookingOptions } from './components/CookingOptions';
import { RecipeCard } from './components/RecipeCard';
import { SavedMenuList } from './components/SavedMenuList';
import { RestaurantRoulette } from './components/RestaurantRoulette';
import { generateRecipe } from './services/apiClient';
import { menuStorage } from './services/menuStorage';
import type { CookingPreferences, IngredientItem, Recipe } from './types/recipe';

function scaleQuantity(baseQty: string, servings: number): string {
  return baseQty.replace(/\d+(?:\.\d+)?/g, (num) => {
    const scaled = Math.round(Number(num) * servings * 10) / 10;
    return String(scaled);
  });
}

export default function App() {
  const savedPrefs = menuStorage.getUserPrefs();

  const [tab, setTab] = useState<'home' | 'cook' | 'menus' | 'roulette'>('home');
  const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
  const [notes, setNotes] = useState<string | undefined>();
  const [seasonings, setSeasonings] = useState<string[]>(['鹽', '醬油', '食用油']);
  const [customAppliances, setCustomAppliances] = useState<string[]>(savedPrefs.customAppliances);
  const [preferences, setPreferences] = useState<CookingPreferences>({
    servings: 1,
    appliances: ['平底鍋'],
    dietaryRestrictions: savedPrefs.dietaryRestrictions,
    maxTimeMinutes: 30,
    modelPreference: 'gemma-4-31b-it',
  });

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [savedMenus, setSavedMenus] = useState<Recipe[]>(() => menuStorage.getAll());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    menuStorage.saveUserPrefs({
      customAppliances,
      dietaryRestrictions: preferences.dietaryRestrictions,
    });
  }, [customAppliances, preferences.dietaryRestrictions]);

  const handleGenerate = async (excludeTitle?: string) => {
    if (ingredients.length === 0) {
      setError('請先拍照上傳或選擇至少一樣食材');
      return;
    }
    if (preferences.appliances.length === 0) {
      setError('請至少選擇 1 項可用的烹煮器具');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await generateRecipe({
        ingredients: ingredients.map(({ name, quantity }) => ({ name, quantity })),
        seasonings,
        preferences,
        excludeTitle,
      });
      setRecipe({
        ...result,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : '食譜生成失敗，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecipe = () => {
    if (!recipe) return;
    setSavedMenus(menuStorage.save(recipe));
  };

  const isRecipeSaved = Boolean(recipe && savedMenus.some((m) => m.id === recipe.id));

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100">
      <header className="bg-stone-900/90 backdrop-blur border-b border-stone-800 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="text-lg font-bold text-amber-400 hover:text-amber-300 transition cursor-pointer"
          >
            🍽️ 現在要吃什麼？
          </button>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTab('cook')}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
                tab === 'cook'
                  ? 'bg-amber-500 text-stone-950 font-semibold'
                  : 'text-stone-300 hover:bg-stone-800'
              }`}
            >
              🍳 智慧食譜
            </button>
            <button
              type="button"
              onClick={() => setTab('roulette')}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
                tab === 'roulette'
                  ? 'bg-amber-500 text-stone-950 font-semibold'
                  : 'text-stone-300 hover:bg-stone-800'
              }`}
            >
              🎲 美食抽籤
            </button>
            <button
              type="button"
              onClick={() => setTab('menus')}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition cursor-pointer ${
                tab === 'menus'
                  ? 'bg-amber-500 text-stone-950 font-semibold'
                  : 'text-stone-300 hover:bg-stone-800'
              }`}
            >
              📖 我的菜單 ({savedMenus.length})
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {tab === 'home' ? (
          <div className="py-8 space-y-8">
            <div className="text-center space-y-3">
              <p className="text-xs uppercase tracking-widest text-amber-400/90 font-medium">
                Smart Kitchen & Dining Assistant
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-stone-100">
                現在要吃什麼？
              </h1>
              <p className="text-stone-400 text-sm max-w-md mx-auto">
                想打開冰箱自己動手做，還是懶得煮交給命運抽一家附近還開著的店？
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <button
                type="button"
                onClick={() => setTab('cook')}
                className="group text-left p-6 rounded-2xl bg-stone-900 border border-stone-800 hover:border-amber-500/60 hover:bg-stone-900/80 transition cursor-pointer space-y-3"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-2xl">
                  🍳
                </div>
                <h2 className="text-xl font-bold text-stone-100 group-hover:text-amber-400 transition">
                  自己煮・AI 智慧食譜
                </h2>
                <p className="text-sm text-stone-400 leading-relaxed">
                  拍下現有食材或請 AI 推薦靈感，根據你的鍋具、人數與忌口，生成專屬步驟食譜。
                </p>
                <span className="inline-block text-xs font-medium text-amber-400 pt-1">
                  開始做菜 →
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTab('roulette')}
                className="group text-left p-6 rounded-2xl bg-stone-900 border border-stone-800 hover:border-rose-500/60 hover:bg-stone-900/80 transition cursor-pointer space-y-3"
              >
                <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-2xl">
                  🎲
                </div>
                <h2 className="text-xl font-bold text-stone-100 group-hover:text-rose-400 transition">
                  不想煮・附近美食抽籤
                </h2>
                <p className="text-sm text-stone-400 leading-relaxed">
                  依台灣標準時間即時過濾附近「營業中」的餐廳，轉一下幫你決定今天吃哪家！
                </p>
                <span className="inline-block text-xs font-medium text-rose-400 pt-1">
                  立即抽籤 →
                </span>
              </button>
            </div>
          </div>
        ) : tab === 'menus' ? (
          <SavedMenuList
            menus={savedMenus}
            onDelete={(id) => setSavedMenus(menuStorage.remove(id))}
          />
        ) : tab === 'roulette' ? (
          <RestaurantRoulette />
        ) : (
          <>
            <ImageUploader
              onIngredientsReady={(items, aiNotes) => {
                setIngredients(
                  items.map((item) =>
                    item.source === 'ai_suggest'
                      ? {
                          ...item,
                          baseQuantity: item.baseQuantity ?? item.quantity,
                          quantity: scaleQuantity(
                            item.baseQuantity ?? item.quantity,
                            preferences.servings
                          ),
                        }
                      : item
                  )
                );
                setNotes(aiNotes);
                setRecipe(null);
              }}
            />

            {ingredients.length > 0 && (
              <>
                <IngredientEditor
                  ingredients={ingredients}
                  onChange={setIngredients}
                  seasonings={seasonings}
                  onSeasoningsChange={setSeasonings}
                  notes={notes}
                />

                <CookingOptions
                  preferences={preferences}
                  onChange={(nextPrefs) => {
                    if (nextPrefs.servings !== preferences.servings) {
                      setIngredients((prev) =>
                        prev.map((item) =>
                          item.source === 'ai_suggest' && item.baseQuantity
                            ? {
                                ...item,
                                quantity: scaleQuantity(item.baseQuantity, nextPrefs.servings),
                              }
                            : item
                        )
                      );
                    }
                    setPreferences(nextPrefs);
                  }}
                  customAppliances={customAppliances}
                  onAddCustomAppliance={(name) =>
                    setCustomAppliances((prev) => Array.from(new Set([...prev, name])))
                  }
                />

                {error && (
                  <p className="text-sm text-red-300 bg-red-950/60 border border-red-800/60 p-3 rounded-xl">
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleGenerate()}
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-stone-950 font-bold rounded-2xl shadow-sm transition cursor-pointer disabled:opacity-50"
                >
                  {loading ? ' 主廚正在設計食譜...' : '✨ 生成專屬食譜'}
                </button>
                                {/* 在這裡加上等待 GIF */}
                {loading && (
                  <div className="bg-stone-900 border border-amber-500/30 rounded-2xl p-6 flex flex-col items-center gap-3 text-center">
                    <img
                      src="/images/loading_3.gif"
                      alt="AI 主廚設計中"
                      className="w-28 h-28 rounded-xl object-cover"
                    />
                    <p className="text-amber-300 text-sm font-medium">
                      ⏳ 正在調配食材比例與烹調步驟，請稍候...
                    </p>
                  </div>
                )}

              </>
            )}
              
            {recipe && (
              <RecipeCard
                recipe={recipe}
                isSaved={isRecipeSaved}
                loading={loading}
                onSave={handleSaveRecipe}
                onRegenerate={() => handleGenerate(recipe.title)}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
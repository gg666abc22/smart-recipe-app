import React from 'react';
import type { Recipe } from '../types/recipe';

interface Props {
  recipe: Recipe;
  isSaved: boolean;
  loading?: boolean;
  onSave?: () => void;
  onRegenerate?: () => void;
}

export const RecipeCard: React.FC<Props> = ({
  recipe,
  isSaved,
  loading,
  onSave,
  onRegenerate,
}) => {
  return (
    <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6 space-y-6">
      <div className="border-b border-stone-800 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-stone-100">{recipe.title}</h2>
            <p className="text-stone-400 text-sm mt-1">{recipe.description}</p>
          </div>
          <div className="flex gap-2">
            {onRegenerate && (
              <button
                type="button"
                disabled={loading}
                onClick={onRegenerate}
                className="px-4 py-2 rounded-xl border border-stone-700 bg-stone-800 text-amber-300 hover:bg-stone-700 text-sm font-medium cursor-pointer disabled:opacity-50"
              >
                {loading ? '生成中...' : '🔄 再換一道'}
              </button>
            )}
            {onSave && (
              <button
                type="button"
                onClick={onSave}
                className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                  isSaved
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                    : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                }`}
              >
                {isSaved ? '✓ 已儲存至菜單' : '⭐ 儲存食譜'}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4 text-xs">
          <span className="px-2.5 py-1 bg-amber-500/15 text-amber-300 border border-amber-500/30 rounded-full">
            ⏱ 備料 {recipe.prepTimeMinutes} 分 ＋ 烹煮 {recipe.cookTimeMinutes} 分
          </span>
          <span className="px-2.5 py-1 bg-sky-500/15 text-sky-300 border border-sky-500/30 rounded-full">
            👥 {recipe.servings} 人份
          </span>
          <span className="px-2.5 py-1 bg-purple-500/15 text-purple-300 border border-purple-500/30 rounded-full">
            📊 難度：{recipe.difficulty}
          </span>
          {recipe.appliancesUsed.map((app) => (
            <span key={app} className="px-2.5 py-1 bg-stone-800 text-stone-300 border border-stone-700 rounded-full">
              🍳 {app}
            </span>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-bold text-stone-200 mb-3">🧾 所需食材與精確份量</h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {recipe.ingredients.map((ing, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center px-3 py-2 rounded-lg bg-stone-800/70 border border-stone-800 text-sm"
            >
              <span className="text-stone-200">
                {ing.name}
                <span
                  className={`ml-2 text-xs px-1.5 py-0.5 rounded ${
                    ing.fromUser
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-stone-700 text-stone-300'
                  }`}
                >
                  {ing.fromUser ? '現有' : '調味'}
                </span>
              </span>
              <span className="font-medium text-amber-300">{ing.amount}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-bold text-stone-200 mb-3">👨‍🍳 烹調步驟</h3>
        <ol className="space-y-3">
          {recipe.steps.map((step) => (
            <li
              key={step.stepNumber}
              className="flex gap-3 p-3.5 rounded-xl bg-stone-800/50 border border-stone-800"
            >
              <span className="w-7 h-7 shrink-0 rounded-full bg-amber-500 text-stone-950 text-sm font-bold flex items-center justify-center">
                {step.stepNumber}
              </span>
              <div className="flex-1">
                <p className="text-stone-200 text-sm leading-relaxed">{step.instruction}</p>
                <p className="text-xs text-stone-400 mt-1">
                  器具：{step.appliance} ・ 約 {step.durationMinutes} 分鐘
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {recipe.tips && (
        <div className="bg-amber-950/40 border border-amber-800/50 rounded-xl p-4 text-sm text-amber-200">
          💡 <strong>主廚小撇步：</strong> {recipe.tips}
        </div>
      )}
    </div>
  );
};
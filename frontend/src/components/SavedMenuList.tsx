import React, { useState } from 'react';
import type { Recipe } from '../types/recipe';
import { RecipeCard } from './RecipeCard';

interface Props {
  menus: Recipe[];
  onDelete: (id: string) => void;
}

export const SavedMenuList: React.FC<Props> = ({ menus, onDelete }) => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Recipe | null>(null);

  const filtered = menus.filter(
    (m) =>
      m.title.includes(query) ||
      m.appliancesUsed.some((a) => a.includes(query))
  );

  if (selected) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="px-4 py-2 bg-stone-900 border border-stone-700 text-stone-200 rounded-xl text-sm font-medium hover:bg-stone-800 cursor-pointer"
        >
          ← 返回菜單列表
        </button>
        <RecipeCard recipe={selected} isSaved={true} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜尋菜名或器具（例如：氣炸鍋）..."
        className="w-full px-4 py-2.5 bg-stone-900 border border-stone-800 text-stone-100 placeholder-stone-500 rounded-xl text-sm focus:outline-none focus:border-amber-500"
      />
      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-stone-900 rounded-2xl border border-stone-800 text-stone-400 text-sm">
          目前沒有符合的收藏菜單
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((menu) => (
            <div
              key={menu.id}
              className="bg-stone-900 p-5 rounded-2xl border border-stone-800 flex flex-col justify-between gap-3"
            >
              <div>
                <h3 className="font-bold text-stone-100 text-lg">{menu.title}</h3>
                <p className="text-xs text-stone-400 mt-1 line-clamp-2">{menu.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {menu.appliancesUsed.map((a) => (
                    <span
                      key={a}
                      className="text-xs px-2 py-0.5 bg-stone-800 text-amber-300 border border-stone-700 rounded-full"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setSelected(menu)}
                  className="text-sm font-medium text-amber-400 hover:text-amber-300 cursor-pointer"
                >
                  查看食譜 →
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(menu.id)}
                  className="text-xs text-stone-500 hover:text-red-400 cursor-pointer"
                >
                  刪除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
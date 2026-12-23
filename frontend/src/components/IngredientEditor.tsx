import React, { useState } from 'react';
import type { IngredientItem } from '../types/recipe';

interface Props {
  ingredients: IngredientItem[];
  onChange: (items: IngredientItem[]) => void;
  seasonings: string[];
  onSeasoningsChange: (list: string[]) => void;
  notes?: string;
}

const COMMON_SEASONINGS = ['鹽', '醬油', '米酒', '糖', '白胡椒', '蒜頭', '食用油', '香油', '烏醋'];

export const IngredientEditor: React.FC<Props> = ({
  ingredients,
  onChange,
  seasonings,
  onSeasoningsChange,
  notes,
}) => {
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('');

  const handleAdd = () => {
    if (!newName.trim()) return;
    onChange([
      ...ingredients,
      {
        id: crypto.randomUUID(),
        name: newName.trim(),
        quantity: newQty.trim() || '適量',
        source: 'manual',
      },
    ]);
    setNewName('');
    setNewQty('');
  };

  const updateItem = (id: string, field: 'name' | 'quantity', value: string) => {
    onChange(ingredients.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const removeItem = (id: string) => {
    onChange(ingredients.filter((item) => item.id !== id));
  };

  const toggleSeasoning = (s: string) => {
    onSeasoningsChange(
      seasonings.includes(s) ? seasonings.filter((x) => x !== s) : [...seasonings, s]
    );
  };

  return (
    <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6 space-y-5">
      <div>
        <h2 className="text-lg font-bold text-stone-100">🥬 確認與微調食材</h2>
        {notes && (
          <p className="text-xs text-amber-300 bg-amber-950/50 border border-amber-800/50 p-2.5 rounded-lg mt-2">
            AI 備註：{notes}
          </p>
        )}
      </div>

      <div className="space-y-2">
        {ingredients.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <input
              value={item.name}
              onChange={(e) => updateItem(item.id, 'name', e.target.value)}
              placeholder="食材名稱"
              className="flex-1 px-3 py-2 bg-stone-800 border border-stone-700 text-stone-100 rounded-lg text-sm focus:outline-none focus:border-amber-500"
            />
            <input
              value={item.quantity}
              onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
              placeholder="數量/單位"
              className="w-28 px-3 py-2 bg-stone-800 border border-stone-700 text-stone-100 rounded-lg text-sm focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="px-2.5 py-2 text-stone-400 hover:text-red-400 hover:bg-stone-800 rounded-lg text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="手動新增食材（如：青蔥）"
          className="flex-1 px-3 py-2 bg-stone-800 border border-stone-700 text-stone-100 placeholder-stone-500 rounded-lg text-sm focus:outline-none focus:border-amber-500"
        />
        <input
          value={newQty}
          onChange={(e) => setNewQty(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="數量（如：2 根）"
          className="w-28 px-3 py-2 bg-stone-800 border border-stone-700 text-stone-100 placeholder-stone-500 rounded-lg text-sm focus:outline-none focus:border-amber-500"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-semibold rounded-lg cursor-pointer"
        >
          新增
        </button>
      </div>

      <div className="border-t border-stone-800 pt-4">
        <p className="text-sm font-medium text-stone-300 mb-2">🧂 家中常備調味料（可複選）</p>
        <div className="flex flex-wrap gap-2">
          {COMMON_SEASONINGS.map((s) => {
            const active = seasonings.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleSeasoning(s)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-stone-950 border-amber-500 font-semibold'
                    : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                }`}
              >
                {active ? '✓ ' : '+ '}
                {s}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
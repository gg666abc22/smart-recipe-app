import React, { useState } from 'react';
import type { CookingPreferences } from '../types/recipe';

interface Props {
  preferences: CookingPreferences;
  onChange: (prefs: CookingPreferences) => void;
  customAppliances: string[];
  onAddCustomAppliance: (name: string) => void;
}

const DEFAULT_APPLIANCES = ['平底鍋', '炒鍋', '湯鍋', '電鍋', '氣炸鍋', '微波爐', '烤箱', '電磁爐'];
const DEFAULT_RESTRICTIONS = ['不吃牛', '不吃豬', '不吃辣', '海鮮過敏', '花生/堅果過敏', '乳製品過敏', '全素', '蛋奶素'];
const TIME_OPTIONS: { label: string; value: number | null }[] = [
  { label: '15 分鐘快手菜', value: 15 },
  { label: '30 分鐘內', value: 30 },
  { label: '45 分鐘內', value: 45 },
  { label: '不限時間', value: null },
];

export const CookingOptions: React.FC<Props> = ({
  preferences,
  onChange,
  customAppliances,
  onAddCustomAppliance,
}) => {
  const [newAppliance, setNewAppliance] = useState('');
  const [newRestriction, setNewRestriction] = useState('');

  const allAppliances = Array.from(new Set([...DEFAULT_APPLIANCES, ...customAppliances]));

  const toggleItem = (list: string[], item: string) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  const handleAddAppliance = () => {
    const val = newAppliance.trim();
    if (!val) return;
    onAddCustomAppliance(val);
    if (!preferences.appliances.includes(val)) {
      onChange({ ...preferences, appliances: [...preferences.appliances, val] });
    }
    setNewAppliance('');
  };

  const handleAddRestriction = () => {
    const val = newRestriction.trim();
    if (!val) return;
    if (!preferences.dietaryRestrictions.includes(val)) {
      onChange({ ...preferences, dietaryRestrictions: [...preferences.dietaryRestrictions, val] });
    }
    setNewRestriction('');
  };

  return (
    <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6 space-y-6">
      <h2 className="text-lg font-bold text-stone-100">🍳 設定烹煮條件</h2>

      <div>
        <p className="text-sm font-medium text-stone-300 mb-2">可用烹煮器具（至少選 1 項）</p>
        <div className="flex flex-wrap gap-2 mb-2">
          {allAppliances.map((app) => {
            const active = preferences.appliances.includes(app);
            return (
              <button
                key={app}
                type="button"
                onClick={() =>
                  onChange({ ...preferences, appliances: toggleItem(preferences.appliances, app) })
                }
                className={`px-3 py-1.5 rounded-lg text-sm border transition cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-stone-950 border-amber-500 font-semibold'
                    : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                }`}
              >
                {app}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2 mt-2">
          <input
            value={newAppliance}
            onChange={(e) => setNewAppliance(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddAppliance()}
            placeholder="其他器具（如：鑄鐵鍋、砂鍋）"
            className="flex-1 px-3 py-1.5 bg-stone-800 border border-stone-700 text-stone-100 placeholder-stone-500 rounded-lg text-sm focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            onClick={handleAddAppliance}
            className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-lg text-sm cursor-pointer"
          >
            + 新增器具
          </button>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-stone-300 mb-2">用餐人數（目前：{preferences.servings} 人份）</p>
        <div className="flex flex-wrap items-center gap-2">
          {[1, 2, 3, 4].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => onChange({ ...preferences, servings: num })}
              className={`px-4 py-1.5 rounded-lg text-sm border cursor-pointer ${
                preferences.servings === num
                  ? 'bg-amber-500 text-stone-950 border-amber-500 font-semibold'
                  : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
              }`}
            >
              {num} 人份
            </button>
          ))}
          <input
            type="number"
            min={1}
            max={10}
            value={preferences.servings}
            onChange={(e) =>
              onChange({ ...preferences, servings: Math.max(1, Math.min(10, Number(e.target.value) || 1)) })
            }
            className="w-20 px-3 py-1.5 bg-stone-800 border border-stone-700 text-stone-100 rounded-lg text-sm text-center"
          />
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-stone-300 mb-2">飲食禁忌／過敏原（選填，會自動記憶）</p>
        <div className="flex flex-wrap gap-2 mb-2">
          {Array.from(new Set([...DEFAULT_RESTRICTIONS, ...preferences.dietaryRestrictions])).map((item) => {
            const active = preferences.dietaryRestrictions.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() =>
                  onChange({
                    ...preferences,
                    dietaryRestrictions: toggleItem(preferences.dietaryRestrictions, item),
                  })
                }
                className={`px-3 py-1 rounded-full text-xs border cursor-pointer ${
                  active
                    ? 'bg-rose-500 text-white border-rose-500 font-medium'
                    : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <input
            value={newRestriction}
            onChange={(e) => setNewRestriction(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddRestriction()}
            placeholder="其他忌口（如：不吃香菜）"
            className="flex-1 px-3 py-1.5 bg-stone-800 border border-stone-700 text-stone-100 placeholder-stone-500 rounded-lg text-sm focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            onClick={handleAddRestriction}
            className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 rounded-lg text-sm cursor-pointer"
          >
            + 新增忌口
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-medium text-stone-300 mb-2">烹調時間上限</p>
          <div className="flex flex-wrap gap-2">
            {TIME_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => onChange({ ...preferences, maxTimeMinutes: opt.value })}
                className={`px-3 py-1.5 rounded-lg text-xs border cursor-pointer ${
                  preferences.maxTimeMinutes === opt.value
                    ? 'bg-amber-500 text-stone-950 border-amber-500 font-semibold'
                    : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-stone-300 mb-2">AI 模型品質</p>
          <select
            value={preferences.modelPreference ?? 'gemma-4-31b-it'}
            onChange={(e) =>
              onChange({
                ...preferences,
                modelPreference: e.target.value as 'gemma-4-31b-it' | 'gemma-4-26b-a4b-it',
              })
            }
            className="w-full px-3 py-1.5 bg-stone-800 border border-stone-700 text-stone-100 rounded-lg text-sm"
          >
            <option value="gemma-4-31b-it">精準模式（Gemma 4 31B）</option>
            <option value="gemma-4-26b-a4b-it">快速模式（Gemma 4 26B）</option>
          </select>
        </div>
      </div>
    </div>
  );
};
import React, { useRef, useState } from 'react';
import { recognizeIngredients, suggestIngredients } from '../services/apiClient';
import type { IngredientItem } from '../types/recipe';

interface Props {
  onIngredientsReady: (items: IngredientItem[], notes?: string) => void;
}

const SUGGEST_STYLES = ['隨機驚喜', '家常台菜', '日式簡餐', '健身高蛋白', '月底省錢料理', '異國風味'];

async function compressImage(file: File): Promise<{ mimeType: string; base64: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxSide = 1280;
      let { width, height } = img;
      if (width > maxSide || height > maxSide) {
        if (width > height) {
          height = Math.round((height * maxSide) / width);
          width = maxSide;
        } else {
          width = Math.round((width * maxSide) / height);
          height = maxSide;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas error'));
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      resolve({ mimeType: 'image/jpeg', base64: dataUrl.split(',')[1] });
    };
    img.onerror = () => reject(new Error('圖片讀取失敗'));
    img.src = url;
  });
}

export const ImageUploader: React.FC<Props> = ({ onIngredientsReady }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [customCraving, setCustomCraving] = useState('');
  const [loadingMode, setLoadingMode] = useState<'a' | 'b' | 'c' | null>(null);
  const [error, setError] = useState('');

  const isLoading = loadingMode !== null;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setLoadingMode('a');
    setError('');
    try {
      const compressed = await Promise.all(Array.from(files).map(compressImage));
      const res = await recognizeIngredients(compressed);
      if (!res.ingredients || res.ingredients.length === 0) {
        setError('照片中沒有辨識到明確食材，請換個角度重拍或手動新增！');
        return;
      }
      const items: IngredientItem[] = res.ingredients.map((i) => ({
        id: crypto.randomUUID(),
        name: i.name,
        quantity: i.quantity,
        source: 'ai_vision',
      }));
      onIngredientsReady(items, res.notes);
    } catch (e) {
      setError(e instanceof Error ? e.message : '辨識失敗，請稍後再試');
    } finally {
      setLoadingMode(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSuggest = async (style: string, mode: 'b' | 'c') => {
    if (!style.trim()) return;
    setLoadingMode(mode);
    setError('');
    try {
      const res = await suggestIngredients(style.trim());
      const items: IngredientItem[] = res.ingredients.map((i) => ({
        id: crypto.randomUUID(),
        name: i.name,
        quantity: i.quantity,
        baseQuantity: i.quantity,
        source: 'ai_suggest',
      }));
      onIngredientsReady(items);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'AI 選材失敗，請稍後再試');
    } finally {
      setLoadingMode(null);
    }
  };

  return (
    <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6 space-y-6">
      {/* 方式 A */}
      <div>
        <h2 className="text-lg font-bold text-stone-100 mb-1">📸 方式 A：拍照或上傳冰箱食材</h2>
        <p className="text-sm text-stone-400 mb-4">支援多張照片，系統會自動壓縮。</p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          disabled={isLoading}
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-8 border-2 border-dashed border-stone-700 rounded-xl bg-stone-800/40 hover:bg-stone-800/80 hover:border-amber-500/50 text-amber-300 font-medium transition cursor-pointer disabled:opacity-60 flex flex-col items-center justify-center gap-2"
        >
          {loadingMode === 'a' ? (
            <>
              <img src="/images/loading_2.gif" alt="辨識中" className="w-20 h-20 rounded-xl object-cover" />
              <span className="text-sm">⏳ 正在搜尋照片中的食材...</span>
            </>
          ) : (
            '點擊拍照或選擇圖片（可多選）'
          )}
        </button>
      </div>

      {/* 方式 B */}
      <div className="border-t border-stone-800 pt-5 space-y-3">
        <h2 className="text-lg font-bold text-stone-100">✨ 方式 B：沒想法？由 AI 幫你選食材</h2>
        <div className="flex flex-wrap gap-2">
          {SUGGEST_STYLES.map((style) => (
            <button
              key={style}
              type="button"
              disabled={isLoading}
              onClick={() => handleSuggest(style, 'b')}
              className="px-4 py-2 rounded-full bg-stone-800 hover:bg-amber-500/20 text-amber-300 text-sm font-medium border border-stone-700 hover:border-amber-500/50 transition cursor-pointer disabled:opacity-50"
            >
              {style}
            </button>
          ))}
        </div>
        {loadingMode === 'b' && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-800/60 border border-amber-500/30">
            <img src="/images/loading.gif" alt="選材中" className="w-14 h-14 rounded-lg object-cover" />
            <span className="text-sm text-amber-300">⏳ 正在為你挑選靈感食材...</span>
          </div>
        )}
      </div>

      {/* 方式 C */}
      <div className="border-t border-stone-800 pt-5 space-y-3">
        <div>
          <h2 className="text-lg font-bold text-stone-100 mb-1">💭 方式 C：自己想吃的料理或口味</h2>
          <p className="text-xs text-stone-400">輸入想吃的菜名或關鍵字，AI 會自動幫你列出所需食材</p>
        </div>
        <div className="flex gap-2">
          <input
            value={customCraving}
            onChange={(e) => setCustomCraving(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSuggest(`我想吃：${customCraving}`, 'c')}
            placeholder="例如：三杯雞、韓式泡菜鍋、蒜香奶油義大利麵..."
            className="flex-1 px-4 py-2.5 bg-stone-800 border border-stone-700 text-stone-100 placeholder-stone-500 rounded-xl text-sm focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            disabled={isLoading || !customCraving.trim()}
            onClick={() => handleSuggest(`我想吃：${customCraving}`, 'c')}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm rounded-xl transition cursor-pointer disabled:opacity-50"
          >
            配好食材
          </button>
        </div>
        {loadingMode === 'c' && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-800/60 border border-amber-500/30">
            <img src="/images/loading.gif" alt="配料中" className="w-14 h-14 rounded-lg object-cover" />
            <span className="text-sm text-amber-300">⏳ 正在幫「{customCraving}」配齊食材...</span>
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-300 bg-red-950/60 border border-red-800/60 p-3 rounded-lg">
          {error}
        </p>
      )}
    </div>
  );
};
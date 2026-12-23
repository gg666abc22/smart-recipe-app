import React, { useEffect, useState } from 'react';
import { fetchNearbyRestaurants, type NearbyRestaurant } from '../services/apiClient';

export const RestaurantRoulette: React.FC = () => {
  const [nowText, setNowText] = useState('');
  const [radius, setRadius] = useState(1000);
  const [onlyConfirmedOpen, setOnlyConfirmedOpen] = useState(true);
  const [restaurants, setRestaurants] = useState<NearbyRestaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [picked, setPicked] = useState<NearbyRestaurant | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const updateClock = () => {
      setNowText(
        new Date().toLocaleString('zh-TW', {
          timeZone: 'Asia/Taipei',
          hour12: false,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLocateAndFetch = () => {
    if (!navigator.geolocation) {
      setError('你的瀏覽器不支援定位功能');
      return;
    }
    setLoading(true);
    setError('');
    setPicked(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await fetchNearbyRestaurants(
            pos.coords.latitude,
            pos.coords.longitude,
            radius
          );
          setRestaurants(data.restaurants);
        } catch (e) {
          setError(e instanceof Error ? e.message : '取得店家失敗');
        } finally {
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
        setError('無法取得位置，請確認瀏覽器已允許「位置權限」');
      }
    );
  };

  const pool = restaurants.filter((r) =>
    onlyConfirmedOpen ? r.openStatus === 'open' : r.openStatus !== 'closed'
  );

  const handleDraw = () => {
    if (pool.length === 0 || rolling) return;
    setRolling(true);
    let count = 0;
    const timer = setInterval(() => {
      const randomItem = pool[Math.floor(Math.random() * pool.length)];
      setPicked(randomItem);
      count++;
      if (count >= 15) {
        clearInterval(timer);
        setRolling(false);
      }
    }, 80);
  };

  return (
    <div className="bg-stone-900 rounded-2xl border border-stone-800 p-6 space-y-6">
      <div className="border-b border-stone-800 pb-4">
        <h2 className="text-xl font-bold text-stone-100">🎲 今天不想煮？附近美食抽籤</h2>
        <p className="text-xs text-stone-400 mt-1">
          台灣標準時間：<span className="font-mono font-medium text-amber-400">{nowText}</span>
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {[500, 1000, 2000].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRadius(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                radius === r
                  ? 'bg-amber-500 text-stone-950 border-amber-500 font-semibold'
                  : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
              }`}
            >
              {r >= 1000 ? `${r / 1000} 公里` : `${r} 公尺`}
            </button>
          ))}
          <div className="flex items-center gap-1.5 text-xs text-stone-400">
            <span>自訂</span>
            <input
              type="number"
              min={100}
              max={10000}
              step={100}
              value={radius}
              onChange={(e) =>
                setRadius(Math.max(100, Math.min(10000, Number(e.target.value) || 100)))
              }
              className="w-20 px-2 py-1.5 bg-stone-800 border border-stone-700 text-stone-100 rounded-xl text-sm text-center"
            />
            <span>公尺</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={handleLocateAndFetch}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 text-sm font-semibold rounded-xl cursor-pointer disabled:opacity-50"
          >
            {loading ? '⏳ 正在搜尋附近營業店家...' : '📍 定位並搜尋附近店家'}
          </button>

          <label className="flex items-center gap-1.5 text-xs text-stone-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyConfirmedOpen}
              onChange={(e) => setOnlyConfirmedOpen(e.target.checked)}
            />
            只抽「確定營業中」店家
          </label>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-300 bg-red-950/60 border border-red-800/60 p-3 rounded-xl">
          {error}
        </p>
      )}

      {restaurants.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-stone-300">
            共找到 <strong>{restaurants.length}</strong> 間附近店家，符合目前時間可抽籤的有{' '}
            <strong className="text-emerald-400">{pool.length}</strong> 間！
          </p>

          {pool.length === 0 ? (
            <p className="text-sm text-amber-300 bg-amber-950/50 border border-amber-800/50 p-3 rounded-xl">
              目前附近沒有「明確標註營業中」的店家，建議取消勾選上方的「只抽確定營業中」，或擴大搜尋距離！
            </p>
          ) : (
            <button
              type="button"
              disabled={rolling}
              onClick={handleDraw}
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-400 hover:to-rose-400 text-white font-bold text-lg rounded-2xl shadow-sm cursor-pointer disabled:opacity-60"
            >
              {rolling ? '🎰 正在幫你抽籤...' : '🎲 立即幫我抽一家！'}
            </button>
          )}
        </div>
      )}

      {picked && (
        <div className="p-5 rounded-2xl bg-stone-800/80 border-2 border-amber-500/60 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500 text-stone-950">
              {rolling ? '抽籤中...' : '🎉 就決定吃這家！'}
            </span>
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                picked.openStatus === 'open'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                  : 'bg-stone-700 text-stone-300'
              }`}
            >
              {picked.openStatus === 'open' ? '✓ 目前營業中' : '營業時間未標註'}
            </span>
          </div>

          <h3 className="text-2xl font-bold text-stone-100 pt-1">{picked.name}</h3>
          <p className="text-sm text-stone-300">類型：{picked.category}</p>
          <p className="text-xs text-stone-400">營業時段：{picked.openingHours}</p>

          {!rolling && (
            <div className="pt-3">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(picked.name)}&center=${picked.lat},${picked.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-4 py-2 bg-stone-900 hover:bg-stone-700 text-amber-300 border border-stone-700 rounded-xl text-sm font-medium"
              >
                🗺️ 在 Google 地圖查看評價與路線 →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
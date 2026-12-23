import { Router } from 'express';
// @ts-ignore 套件無內建 TS 型別定義
import opening_hours from 'opening_hours';
import { callGemmaText, MODEL_FAST } from '../services/gemmaClient';

export const restaurantsRouter = Router();

interface OverpassElement {
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface NominatimItem {
  place_id: number;
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  extratags?: Record<string, string>;
}

interface RestaurantResult {
  id: string;
  name: string;
  category: string;
  openingHours: string;
  openStatus: 'open' | 'closed' | 'unknown';
  lat: number;
  lng: number;
}

function checkOpenNow(rawHours: string | undefined, now: Date): 'open' | 'closed' | 'unknown' {
  if (!rawHours) return 'unknown';
  try {
    const oh = new opening_hours(rawHours);
    return oh.getState(now) ? 'open' : 'closed';
  } catch {
    return 'unknown';
  }
}

async function searchByNominatim(
  lat: number,
  lng: number,
  radius: number,
  now: Date
): Promise<RestaurantResult[]> {
  const dLat = radius / 111320;
  const dLng = radius / (111320 * Math.cos((lat * Math.PI) / 180));
  const viewbox = `${lng - dLng},${lat + dLat},${lng + dLng},${lat - dLat}`;

  const keywords = ['restaurant', 'fast_food', 'cafe'];
  const results: RestaurantResult[] = [];
  const seen = new Set<string>();

  for (const kw of keywords) {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${kw}&viewbox=${viewbox}&bounded=1&limit=20&extratags=1&accept-language=zh-TW`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'SmartRecipeApp/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) continue;

    const list = (await res.json()) as NominatimItem[];
    for (const item of list) {
      const name = item.name || item.display_name.split(',')[0].trim();
      if (!name || seen.has(name)) continue;
      seen.add(name);

      const tags = item.extratags ?? {};
      results.push({
        id: `nom-${item.place_id}`,
        name,
        category: tags.cuisine || item.type || '餐廳',
        openingHours: tags.opening_hours || '未提供營業時間',
        openStatus: checkOpenNow(tags.opening_hours, now),
        lat: Number(item.lat),
        lng: Number(item.lon),
      });
    }
  }

  return results;
}

async function fallbackByGemma(
  lat: number,
  lng: number,
  nowText: string
): Promise<RestaurantResult[]> {
  let areaName = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  try {
    const geoRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=zh-TW`,
      { headers: { 'User-Agent': 'SmartRecipeApp/1.0' } }
    );
    if (geoRes.ok) {
      const geo = (await geoRes.json()) as { display_name?: string };
      if (geo.display_name) areaName = geo.display_name;
    }
  } catch {
    // 忽略反查失敗
  }

  const raw = await callGemmaText(
    MODEL_FAST,
    '你是一個台灣美食推薦助手，請只回傳純 JSON 格式，不要有多餘文字。',
    `使用者位於「${areaName}」，現在台灣時間是 ${nowText}。請推薦 8 種適合這個時段且該區域常見的真實餐廳或連鎖美食選項，格式：{"restaurants":[{"name":"店名","category":"類型","openingHours":"11:00-22:00","openStatus":"open"}]}`
  );
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return [];
  const parsed = JSON.parse(match[0]) as {
    restaurants?: { name: string; category?: string; openingHours?: string }[];
  };
  return (parsed.restaurants ?? []).map((r, i) => ({
    id: `gemma-${Date.now()}-${i}`,
    name: r.name,
    category: r.category || '餐廳',
    openingHours: r.openingHours || '依現場為準',
    openStatus: 'open',
    lat,
    lng,
  }));
}

restaurantsRouter.get('/nearby', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radius = Math.min(10000, Math.max(100, Number(req.query.radius) || 1000));

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    res.status(400).json({ error: '缺少正確的經緯度座標' });
    return;
  }

  const now = new Date();
  const nowText = now.toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false });

  try {
    const query = `[out:json][timeout:12];node["amenity"~"restaurant|fast_food|cafe"](around:${radius},${lat},${lng});out 200;`;
    const endpoints = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.private.coffee/api/interpreter',
    ];

    let data: { elements?: OverpassElement[] } | null = null;
    for (const url of endpoints) {
      try {
        const resAttempt = await fetch(`${url}?data=${encodeURIComponent(query)}`, {
          headers: { 'User-Agent': 'SmartRecipeApp/1.0' },
          signal: AbortSignal.timeout(6000),
        });
        const text = await resAttempt.text();
        if (resAttempt.ok && text.trim().startsWith('{')) {
          data = JSON.parse(text) as { elements?: OverpassElement[] };
          break;
        }
      } catch {
        // 換下一個
      }
    }

    let restaurants: RestaurantResult[] = [];

    if (data) {
      restaurants = (data.elements ?? [])
        .filter((el) => el.tags?.name)
        .map((el) => {
          const tags = el.tags!;
          return {
            id: String(el.id),
            name: tags.name,
            category: tags.cuisine || tags.amenity || '餐廳',
            openingHours: tags.opening_hours || '未提供營業時間',
            openStatus: checkOpenNow(tags.opening_hours, now),
            lat: el.lat ?? el.center?.lat ?? lat,
            lng: el.lon ?? el.center?.lon ?? lng,
          };
        });
    } else {
      console.warn('Overpass 無法連線，改用 Nominatim 地圖搜尋...');
      restaurants = await searchByNominatim(lat, lng, radius, now);
      if (restaurants.length === 0) {
        console.warn('Nominatim 無結果，改用 Gemma 4 推薦...');
        restaurants = await fallbackByGemma(lat, lng, nowText);
      }
    }

    res.json({ serverTime: nowText, restaurants });
  } catch (err) {
    console.error('Nearby restaurants error:', err);
    res.status(500).json({ error: '查詢附近店家失敗，請稍後再試' });
  }
});
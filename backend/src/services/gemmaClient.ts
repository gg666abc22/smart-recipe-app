import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const MODEL_FAST = 'gemma-4-26b-a4b-it';
export const MODEL_PRECISE = 'gemma-4-31b-it';
const MODEL_BACKUP = 'gemini-3.5-flash-lite'; // 兩個 Gemma 4 都塞車時的免費備援

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function generateWithFallback(
  primaryModel: string,
  contents: Parameters<typeof ai.models.generateContent>[0]['contents'],
  systemInstruction: string
): Promise<string> {
  const secondaryGemma = primaryModel === MODEL_FAST ? MODEL_PRECISE : MODEL_FAST;
  const attempts = [primaryModel, secondaryGemma, MODEL_BACKUP];

  let lastError: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const model = attempts[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: { systemInstruction },
      });
      if (i > 0) console.log(`✅ 已透過備援模型 ${model} 成功生成！`);
      return response.text ?? '';
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      if ((status === 503 || status === 429) && i < attempts.length - 1) {
        console.warn(`模型 ${model} 忙碌 (${status})，切換下一個模型重試...`);
        await sleep(1000);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

export async function callGemmaText(
  model: string,
  systemInstruction: string,
  userPrompt: string
): Promise<string> {
  return generateWithFallback(model, userPrompt, systemInstruction);
}

export async function callGemmaVision(
  systemInstruction: string,
  images: { mimeType: string; base64: string }[],
  userPrompt: string
): Promise<string> {
  const imageParts = images.map((img) => ({
    inlineData: {
      mimeType: img.mimeType,
      data: img.base64,
    },
  }));
  return generateWithFallback(MODEL_FAST, [...imageParts, { text: userPrompt }], systemInstruction);
}
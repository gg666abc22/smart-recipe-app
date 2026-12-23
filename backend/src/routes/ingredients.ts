import { Router } from 'express';
import { z } from 'zod';
import { callGemmaText, callGemmaVision, MODEL_FAST } from '../services/gemmaClient';
import {
  RECOGNIZE_SYSTEM_PROMPT,
  SUGGEST_SYSTEM_PROMPT,
  parseJsonFromModel,
} from '../prompts/recipePrompts';

export const ingredientsRouter = Router();

const recognizeSchema = z.object({
  images: z
    .array(
      z.object({
        mimeType: z.string(),
        base64: z.string(),
      })
    )
    .min(1),
});

ingredientsRouter.post('/recognize', async (req, res) => {
  try {
    const { images } = recognizeSchema.parse(req.body);
    const raw = await callGemmaVision(
      RECOGNIZE_SYSTEM_PROMPT,
      images,
      '請辨識這些照片中的所有食材。'
    );
    const data = parseJsonFromModel(raw);
    res.json(data);
  } catch (err) {
    console.error('Recognize error:', err);
    res.status(500).json({ error: '食材辨識失敗，請確認圖片或稍後再試' });
  }
});

ingredientsRouter.post('/suggest', async (req, res) => {
  try {
    const style = typeof req.body?.style === 'string' ? req.body.style : '隨機家常料理';
    const raw = await callGemmaText(
      MODEL_FAST,
      SUGGEST_SYSTEM_PROMPT,
      `請為我挑選適合「${style}」的食材組合。`
    );
    const data = parseJsonFromModel(raw);
    res.json(data);
  } catch (err) {
    console.error('Suggest error:', err);
    res.status(500).json({ error: 'AI 推薦食材失敗，請稍後再試' });
  }
});
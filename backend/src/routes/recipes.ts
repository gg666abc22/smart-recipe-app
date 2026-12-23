import { Router } from 'express';
import { z } from 'zod';
import { callGemmaText, MODEL_PRECISE } from '../services/gemmaClient';
import { RECIPE_SYSTEM_PROMPT, parseJsonFromModel } from '../prompts/recipePrompts';

export const recipesRouter = Router();

const generateSchema = z.object({
  ingredients: z.array(z.object({ name: z.string(), quantity: z.string() })).min(1),
  seasonings: z.array(z.string()).default([]),
  preferences: z.object({
    servings: z.number().min(1).max(10),
    appliances: z.array(z.string()).min(1),
    dietaryRestrictions: z.array(z.string()).default([]),
    maxTimeMinutes: z.number().nullable(),
    modelPreference: z.enum(['gemma-4-31b-it', 'gemma-4-26b-a4b-it']).optional(),
  }),
  excludeTitle: z.string().optional(), // 「換一道」時避免重複
});

recipesRouter.post('/generate', async (req, res) => {
  try {
    const body = generateSchema.parse(req.body);
    const model = body.preferences.modelPreference ?? MODEL_PRECISE;

    const userPrompt = `
現有食材：${body.ingredients.map((i) => `${i.name} (${i.quantity})`).join('、')}
家中有常備調味料：${body.seasonings.length ? body.seasonings.join('、') : '無特別指定'}
可用烹煮器具（只能用這些）：${body.preferences.appliances.join('、')}
用餐人數：${body.preferences.servings} 人份
飲食禁忌／過敏原：${body.preferences.dietaryRestrictions.length ? body.preferences.dietaryRestrictions.join('、') : '無'}
時間上限：${body.preferences.maxTimeMinutes ? `${body.preferences.maxTimeMinutes} 分鐘內` : '不限'}
${body.excludeTitle ? `請設計與「${body.excludeTitle}」不同的料理。` : ''}
    `.trim();

    const raw = await callGemmaText(model, RECIPE_SYSTEM_PROMPT, userPrompt);
    const recipe = parseJsonFromModel(raw);
    res.json(recipe);
  } catch (err) {
    console.error('Generate recipe error:', err);
    res.status(500).json({ error: '食譜生成失敗，請稍後再試' });
  }
});
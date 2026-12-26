import { DynamicQuestion, PracticeFocus } from '../utils/questionGenerator';
import { getCumulativePool } from '../data/chapters';
import { FORM_META_MAP } from '../utils/conjugationEngine';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

export const isGeminiConfigured = Boolean(GEMINI_API_KEY && GEMINI_API_KEY.trim().length > 10);

/**
 * Optional Gemini API generator: creates fresh contextual Japanese questions
 * STRICTLY constrained to the words & tenses the learner has unlocked up to `chapterOrder`,
 * with natural Hong Kong Cantonese explanations!
 */
export async function generateGeminiChapterQuestions(options: {
  chapterOrder: number;
  focus: PracticeFocus;
  count?: number;
}): Promise<DynamicQuestion[]> {
  if (!isGeminiConfigured || !GEMINI_API_KEY) {
    throw new Error('未設定 VITE_GEMINI_API_KEY，請喺 .env 加入你嘅免費 Gemini API Key。');
  }

  const { chapterOrder, focus, count = 6 } = options;
  const pool = getCumulativePool(chapterOrder);
  const sampleWords = pool.allAllowedVocab
    .sort(() => Math.random() - 0.5)
    .slice(0, 45)
    .map((w) => `${w.kanji}(${w.hiragana}:${w.meaning})`)
    .join(', ');
  const allowedFormNames = pool.allAllowedForms.map((f) => FORM_META_MAP[f].label).join('、');

  const prompt = `你係香港日文老師，請用廣東話出 ${count} 條互動選擇題（focus: ${focus}）。
嚴格規則：
1. 只可以使用以下已學詞彙（絕對唔好用未學過嘅高難度詞）：${sampleWords}
2. 只可以使用以下已學時態：${allowedFormNames || '辞書形、ます形'}
3. 回傳純 JSON 陣列（唔要 markdown code fence），每個物件格式：
{
  "prompt": "題目（日文句子配廣東話指示）",
  "choices": ["選項A", "選項B", "選項C", "選項D"],
  "answerIndex": 0,
  "expectedKana": "正確答案平假名",
  "explanation": "清晰廣東話解釋"
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7 },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API 呼叫失敗 (${res.status})，已切換回內建動態題庫。`);
  }

  const data = await res.json();
  const text: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '[]';
  const cleaned = text.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned) as Array<{
    prompt: string;
    choices: string[];
    answerIndex: number;
    expectedKana: string;
    explanation: string;
  }>;

  return parsed.map((q, idx) => ({
    id: `gemini-${Date.now()}-${idx}`,
    category: focus === 'tense' ? 'tense' : 'vocab',
    mode: 'choice',
    prompt: `✨ [AI] ${q.prompt}`,
    choices: q.choices,
    answerIndex: q.answerIndex,
    expectedKana: q.expectedKana || q.choices[q.answerIndex] || '',
    audioText: q.expectedKana || q.choices[q.answerIndex] || '',
    explanation: q.explanation,
    vocabId: pool.currentChapterVocab[0]?.id ?? 'ai',
  }));
}

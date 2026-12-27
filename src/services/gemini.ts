import { DynamicQuestion, PracticeFocus } from '../utils/questionGenerator';
import { getCumulativePool } from '../data/chapters';
import { FORM_META_MAP } from '../utils/conjugationEngine';

// 前端唔再儲存任何私密 API Key，統一由後端 /api/ai-questions 安全呼叫
export const isGeminiConfigured = true;

/**
 * 透過安全後端 /api/ai-questions 呼叫 OpenAI-compatible AI 生成全新情景題，
 * 嚴格限制只用學員喺第 1–chapterOrder 課學過嘅詞彙同時態，並以香港廣東話解釋！
 */
export async function generateGeminiChapterQuestions(options: {
  chapterOrder: number;
  focus: PracticeFocus;
  count?: number;
}): Promise<DynamicQuestion[]> {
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

  const res = await fetch('/api/ai-questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    questions?: Array<{
      prompt: string;
      choices: string[];
      answerIndex: number;
      expectedKana: string;
      explanation: string;
    }>;
  };

  if (!res.ok || !Array.isArray(payload.questions)) {
    throw new Error(
      payload.error || `AI 後端呼叫失敗 (${res.status})，請確認已於 Vercel 加入 AI_API_KEY。`
    );
  }

  return payload.questions.map((q, idx) => ({
    id: `ai-${Date.now()}-${idx}`,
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

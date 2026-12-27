import { DynamicQuestion, PracticeFocus } from '../utils/questionGenerator';
import { CHAPTERS, getCumulativePool } from '../data/chapters';
import { FORM_META_MAP } from '../utils/conjugationEngine';

// 前端唔再儲存任何私密 API Key，統一由後端 /api/ai-questions 安全呼叫
export const isGeminiConfigured = true;

/**
 * 透過安全後端 /api/ai-questions 呼叫 AI 生成 10 條全新情景題，
 * 嚴格限制只用學員喺第 1–chapterOrder 課學過嘅詞彙、文法同時態（明確列出禁止未學文法），
 * 並以香港廣東話解釋！
 */
export async function generateGeminiChapterQuestions(options: {
  chapterOrder: number;
  fromChapterOrder?: number;
  focus: PracticeFocus;
  count?: number;
}): Promise<DynamicQuestion[]> {
  const { chapterOrder, fromChapterOrder, focus, count = 10 } = options;
  const pool = getCumulativePool(chapterOrder);
  const currentChapter = CHAPTERS.find((c) => c.order === chapterOrder);

  const learnedChapters = CHAPTERS.filter(
    (c) =>
      c.order <= chapterOrder &&
      (fromChapterOrder ? c.order >= fromChapterOrder : true) &&
      !c.isVocabOnly
  );
  const forbiddenChapters = CHAPTERS.filter((c) => c.order > chapterOrder && !c.isVocabOnly);

  const allowedGrammarList = learnedChapters
    .flatMap((c) => c.grammarPoints.map((g) => `[第${c.order}課] ${g.title}（${g.pattern}）`))
    .join('\n- ');

  const forbiddenTopics = forbiddenChapters
    .slice(0, 8)
    .map((c) => c.title)
    .join('、');

  const currentSample = [...pool.currentChapterVocab]
    .sort(() => Math.random() - 0.5)
    .slice(0, 32)
    .map((w) => `${w.kanji}(${w.hiragana}:${w.meaning})`)
    .join(', ');

  const prevSample = [...pool.previousChaptersVocab]
    .sort(() => Math.random() - 0.5)
    .slice(0, 18)
    .map((w) => `${w.kanji}(${w.hiragana}:${w.meaning})`)
    .join(', ');

  const allowedFormNames = pool.allAllowedForms.map((f) => FORM_META_MAP[f].label).join('、');

  const prompt = `你係嚴謹嘅香港日文老師。學生目前只係學到【第 ${chapterOrder} 課：${currentChapter?.title ?? ''}】（JLPT ${currentChapter?.level ?? 'N5'}）。
請用香港廣東話出【剛好 ${count} 條】四選一互動日文測驗題（焦點：${focus === 'vocab' ? '詞彙' : focus === 'tense' ? '時態與文法' : '詞彙＋文法＋時態混合'}）。

【嚴格教學大綱限制 — 必須 100% 遵守】：
1. 只能使用以下已學文法概念（重點考第 ${chapterOrder} 課內容，佔至少 7 題）：
- ${allowedGrammarList || '基礎名詞句 A は B です、の、を、ます／ません'}
2. 只能使用以下已學時態變化：${allowedFormNames || '辞書形、ます形、ません形'}
3. 【絕對禁止】出現任何未學過嘅文法或時態（例如：${forbiddenTopics || 'N3 以上高級文法'}；如果學生未學到該課，絕對唔可以用過去式、て形、ない形、た形、比較句、可能形、被動、使役、敬語等！）。
4. 優先使用以下本課詞彙：${currentSample}
   ${prevSample ? `亦可適量搭配之前已學詞彙：${prevSample}` : ''}
5. 題目設計要求：
   - 題目唔好自爆答案，亦唔好喺填充題題目入面直接寫廣東話翻譯（需要提示請放去 "hintText" 欄位）。
   - 每條題目必須有剛好 4 個互不相同嘅選項，且只有 1 個唯一正確答案（answerIndex 必須係 0–3 整數，並隨機分散正確答案位置，唔好全部擺喺 0）。
   - 每條題目互相獨立、句型多變，唔好重複。

請嚴格回傳純 JSON 陣列（唔要任何 markdown code fence 或額外說明文字），格式如下：
[
  {
    "prompt": "乾淨日文題目（例如：填入正確助詞：わたし（　）がくせいです。）",
    "hintText": "可選提示（例如：意思提示：我係學生。）",
    "choices": ["選項A", "選項B", "選項C", "選項D"],
    "answerIndex": 1,
    "expectedKana": "正確答案嘅日文平假名",
    "explanation": "清晰簡潔嘅香港廣東話解釋"
  }
]`;

  const res = await fetch('/api/ai-questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    questions?: Array<{
      prompt: string;
      hintText?: string;
      choices: string[];
      answerIndex: number;
      expectedKana: string;
      explanation: string;
    }>;
  };

  if (!res.ok || !Array.isArray(payload.questions) || payload.questions.length === 0) {
    throw new Error(
      payload.error || `AI 服務暫時未能連線 (${res.status})，請稍後再試或先使用內建測驗。`
    );
  }

  return payload.questions.slice(0, count).map((q, idx) => {
    const safeChoices = Array.isArray(q.choices) && q.choices.length >= 2 ? q.choices : ['は', 'を', 'の', 'か'];
    const safeIdx =
      typeof q.answerIndex === 'number' && q.answerIndex >= 0 && q.answerIndex < safeChoices.length
        ? q.answerIndex
        : 0;
    const ansText = safeChoices[safeIdx] || '';
    const uniqueAiId = `ai-q-${chapterOrder}-${Date.now()}-${idx}`;
    return {
      id: uniqueAiId,
      category: 'tense',
      mode: 'choice',
      prompt: `✨ [AI] ${q.prompt}`,
      hintText: q.hintText?.trim() ? q.hintText.trim() : undefined,
      choices: safeChoices,
      answerIndex: safeIdx,
      expectedKana: q.expectedKana || ansText,
      expectedKanji: ansText,
      audioText: q.expectedKana || ansText,
      explanation: q.explanation || '請參考本課文法重點。',
      vocabId: uniqueAiId,
      conceptId: `ai-ch${chapterOrder}`,
      conceptLabel: `第 ${chapterOrder} 課 AI 情景題`,
    };
  });
}

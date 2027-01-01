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
/**
 * 修正 AI 填充題常見嘅「括號前後字詞重複」問題：
 * 例如 prompt = "あの人は先生（ ）ありません。" 而答案 = "ではありません"
 * 偵測到答案尾段 "ありません" 同括號後面開頭 "ありません" 重疊，自動削走重複部分變成 "あの人は先生（　）。"。
 */
export function sanitizeAiBlankOverlap(rawPrompt: string, answer: string): string {
  const ans = answer.trim();
  if (!rawPrompt || !ans) return rawPrompt;

  const blankRegex = /([（(]\s*[）)]|＿{2,}|_{2,})/;
  const match = rawPrompt.match(blankRegex);
  if (!match || match.index === undefined) return rawPrompt;

  const before = rawPrompt.slice(0, match.index);
  const blankToken = match[0];
  let after = rawPrompt.slice(match.index + blankToken.length);
  let trimmedBefore = before;

  // 1) Check suffix of `ans` overlapping with prefix of `after` (allow leading spaces in `after`)
  const afterLeadingSpaces = after.match(/^\s*/)?.[0] ?? '';
  const afterTrimmed = after.slice(afterLeadingSpaces.length);
  let maxRightOverlap = 0;
  const maxLenRight = Math.min(ans.length, afterTrimmed.length);
  for (let len = maxLenRight; len >= 2; len--) {
    if (ans.endsWith(afterTrimmed.slice(0, len))) {
      maxRightOverlap = len;
      break;
    }
  }
  if (maxRightOverlap >= 2) {
    after = afterTrimmed.slice(maxRightOverlap);
  }

  // 2) Check prefix of `ans` overlapping with suffix of `before` (allow trailing spaces in `before`)
  const beforeTrailingSpaces = trimmedBefore.match(/\s*$/)?.[0] ?? '';
  const beforeTrimmed = trimmedBefore.slice(0, trimmedBefore.length - beforeTrailingSpaces.length);
  let maxLeftOverlap = 0;
  const maxLenLeft = Math.min(ans.length, beforeTrimmed.length);
  for (let len = maxLenLeft; len >= 2; len--) {
    if (ans.startsWith(beforeTrimmed.slice(beforeTrimmed.length - len))) {
      maxLeftOverlap = len;
      break;
    }
  }
  if (maxLeftOverlap >= 2) {
    trimmedBefore = beforeTrimmed.slice(0, beforeTrimmed.length - maxLeftOverlap);
  }

  return `${trimmedBefore}${blankToken}${after}`;
}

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

  const prompt = `你係極度嚴謹嘅香港日文老師。學生目前只係學到【第 ${chapterOrder} 課：${currentChapter?.title ?? ''}】（JLPT ${currentChapter?.level ?? 'N5'}）。
請用香港廣東話出【剛好 ${count} 條】高質素四選一互動日文測驗題（焦點：${focus === 'vocab' ? '詞彙' : focus === 'tense' ? '時態與文法' : '詞彙＋文法＋時態混合'}）。

【一、嚴格教學大綱限制 — 必須 100% 遵守】：
1. 只能使用以下已學文法概念（重點考第 ${chapterOrder} 課內容，佔至少 7 題）：
- ${allowedGrammarList || '基礎名詞句 A は B です、の、を、ます／ません'}
2. 只能使用以下已學時態變化：${allowedFormNames || '辞書形、ます形、ません形'}
3. 【絕對禁止】出現任何未學過嘅文法或時態（例如：${forbiddenTopics || 'N3 以上高級文法'}；如果學生未學到該課，絕對唔可以用過去式、て形、ない形、た形、比較句、可能形、被動、使役、敬語等！）。
4. 優先使用以下本課詞彙：${currentSample}
   ${prevSample ? `亦可適量搭配之前已學詞彙：${prevSample}` : ''}

【二、防呆與零歧義鐵律 — 出題後必須逐條自我檢查】：
1. 【絕對禁止括號前後字詞重複（最常見錯誤！）】：
   - 將正確答案 choices[answerIndex] 直接代入題目嘅「（ ）」入面，整句日文必須 100% 通順、零重複字！
   - ❌ 錯誤例子：「あの人は先生（ ）ありません。」＋答案「ではありません」→ 代入後變「先生ではありませんありません」（重複咗「ありません」，嚴禁！）。
   - ✅ 正確做法：如果要考「ではありません」，題目要寫「あの人は先生（ ）。」（括號後面唔好再寫「ありません」）；如果要保留「ありません」，答案就應該係「では」而唔係「ではありません」！
2. 【題目本身必須有足夠線索，確保只有 1 個唯一合理答案（絕對唔好將必要條件收埋喺 hintText！）】：
   - ❌ 錯誤例子：「妹は水を（ ）。」而選項同時有「のみます」同「のみません」→ 兩句文法都啱，唔睇提示根本唔知要揀肯定定否定！
   - ✅ 正確做法 A（日文情景自足，最推薦）：喺題目入面寫清日文對話或前後文，令唯一答案自然浮現。例如：「Q：妹は水を飲みますか。／ A：いいえ、（ ）。」或「昨日ではなく、今日（ ）。」
   - ✅ 正確做法 B（明確標示要求）：如果單靠短句無法分辨肯定／否定／時態／語氣，必須直接喺 prompt 寫明情景或變形要求，例如：「【情景：妹妹唔飲水】妹は水を（ ）。」或「將「飲む」變成【禮貌否定式】：妹は水を（ ）。」
3. 【hintText 要做真正有用嘅解題錦囊】：
   - hintText 係俾學生唔識做時撳嚟睇嘅「文法／詞性提示」（例如：「五段動詞否定禮貌式：將詞尾 u 段轉 i 段再加 ません」或「表示動作對象嘅助詞」），唔好淨係寫一句空泛嘅「否定句結尾」，亦唔好將題目必要嘅肯定／否定要求收埋喺度。
4. 【10 條題目必須 100% 唔重複情景同句型】：
   - 10 條題目要分散喺唔同日常場景（例如：校園課室、餐廳飲茶、家庭日常、交通出行、購物、時間安排、興趣愛好、朋友對話等）。
   - 唔好連續或者重複用同一個句型框架、同一個主語（唔好全部都係 わたし／あの人／先生）、同一個動詞或同一個正確答案！
   - 建議題型多樣化：助詞填充、對話應答、動詞／形容詞活用變形、詞彙語境選擇、語序／意思判斷。
5. 【選項格式】：
   - 每條必須有剛好 4 個互不相同嘅選項，且只有 1 個唯一正確答案（其他 3 個干擾項必須係明顯唔啱文法或唔符合題目情景）。
   - answerIndex 必須係 0–3 整數，並平均隨機分散喺 0、1、2、3，唔好集中喺同一個位置。

請嚴格回傳純 JSON 陣列（唔要任何 markdown code fence 或額外說明文字），格式如下：
[
  {
    "prompt": "語境完整、無重複字、無歧義嘅日文題目（例如：Q：あの人は先生ですか。／ A：いいえ、先生（　）。）",
    "hintText": "實用文法／詞性解題提示（例如：名詞禮貌否定句要用「ではありません」。）",
    "choices": ["です", "か", "の", "ではありません"],
    "answerIndex": 3,
    "expectedKana": "ではありません",
    "explanation": "清晰簡潔嘅香港廣東話解釋（講明點解呢個答案啱，同埋其他干擾項錯喺邊）"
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

  const seenPrompts = new Set<string>();
  const results: DynamicQuestion[] = [];

  for (let idx = 0; idx < payload.questions.length && results.length < count; idx++) {
    const q = payload.questions[idx];
    const safeChoices =
      Array.isArray(q.choices) && q.choices.length >= 2
        ? Array.from(new Set(q.choices.map((c) => String(c).trim()).filter(Boolean)))
        : ['は', 'を', 'の', 'か'];
    const rawAns =
      typeof q.answerIndex === 'number' &&
      q.answerIndex >= 0 &&
      q.answerIndex < (q.choices?.length ?? 0)
        ? String(q.choices[q.answerIndex]).trim()
        : safeChoices[0] || '';
    const safeIdx = Math.max(0, safeChoices.indexOf(rawAns));
    const ansText = safeChoices[safeIdx] || '';

    const cleanedPrompt = sanitizeAiBlankOverlap(String(q.prompt || '').trim(), ansText);
    const dedupKey = cleanedPrompt.replace(/\s+/g, '');
    if (!dedupKey || seenPrompts.has(dedupKey)) continue;
    seenPrompts.add(dedupKey);

    const uniqueAiId = `ai-q-${chapterOrder}-${Date.now()}-${results.length}`;
    results.push({
      id: uniqueAiId,
      category: 'tense',
      mode: 'choice',
      prompt: `✨ [AI] ${cleanedPrompt}`,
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
    });
  }

  return results;
}

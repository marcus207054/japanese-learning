/**
 * Vercel Serverless Function: /api/ai-questions
 * 安全喺伺服器端讀取私密環境變數（AI_API_KEY），唔會暴露任何 Key 去瀏覽器！
 * 支援任何 OpenAI-compatible AI 供應商（例如 DeepSeek、Qwen / DashScope、OpenRouter 等）。
 *
 * Vercel Environment Variables 設定（全部設做 Sensitive，唔加 VITE_ 前綴）：
 *   AI_API_KEY   = 你嘅 API Key
 *   AI_BASE_URL  = https://api.deepseek.com/v1 （可選，預設 DeepSeek）
 *   AI_MODEL     = deepseek-chat               （可選，預設 deepseek-chat）
 */

interface IncomingReq {
  method?: string;
  body?: {
    prompt?: string;
  };
}

interface OutgoingRes {
  status: (code: number) => OutgoingRes;
  json: (payload: unknown) => void;
}

export default async function handler(req: IncomingReq, res: OutgoingRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.AI_API_KEY;
  if (!apiKey || apiKey === 'xxxxx' || apiKey.trim().length < 8) {
    return res.status(503).json({
      error: '尚未喺 Vercel Environment Variables 設定有效嘅 AI_API_KEY（無 VITE_ 前綴）。',
    });
  }

  const prompt = req.body?.prompt;
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: '缺少出題 prompt 參數。' });
  }

  const baseUrl = (process.env.AI_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
  const model = process.env.AI_MODEL || 'deepseek-chat';

  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [
          {
            role: 'system',
            content:
              '你係極度嚴謹嘅香港日文老師。出題時必須逐題將正確答案代入括號檢查：絕對不可有括號前後重複字詞，題目本身必須語境清晰無歧義（只有唯一合理答案），且所有題目情景互不重複。請嚴格回傳純 JSON 陣列（唔要 markdown code fence）。',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: `AI API 呼叫失敗 (${upstream.status})，請檢查 AI_API_KEY / AI_BASE_URL / AI_MODEL 設定。`,
      });
    }

    const data = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data?.choices?.[0]?.message?.content ?? '[]';
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned) as unknown;
    const questions = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { questions?: unknown }).questions)
      ? (parsed as { questions: unknown[] }).questions
      : [];
    return res.status(200).json({ questions });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '未知錯誤';
    return res.status(500).json({ error: `後端生成題目失敗：${msg}` });
  }
}

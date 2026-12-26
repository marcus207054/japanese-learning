import { VocabItem } from '../types';
import { normalizeJapaneseAnswer, romajiToHiragana } from './romajiToKana';

/**
 * 將片假名統一轉為平假名，方便同時搜尋平片假名（例如輸入 "su" 可同時搵到 すし 同 スーパー）
 */
function toHiraganaOnly(str: string): string {
  let out = '';
  for (const ch of str) {
    const code = ch.charCodeAt(0);
    if (code >= 0x30a1 && code <= 0x30f6) {
      out += String.fromCharCode(code - 0x60);
    } else {
      out += ch;
    }
  }
  return out;
}

/**
 * 檢查輸入字串是否包含英文字母，並回傳轉換後嘅平假名預覽（例如 "no" -> "の", "su" -> "す", "tabe" -> "たべ"）
 */
export function getRomajiKanaPreview(rawQuery: string): string {
  const q = rawQuery.trim();
  if (!q || !/[a-zA-Z]/.test(q)) return '';
  const converted = normalizeJapaneseAnswer(romajiToHiragana(q, true));
  // Strip any leftover unconverted ASCII consonants so e.g. "tab" still previews "た"
  const kanaOnly = converted.replace(/[a-zA-Z]/g, '');
  return kanaOnly;
}

/**
 * 萬用日文詞庫搜尋：
 * 支援 漢字 / 平假名 / 片假名 / 廣東話意思 / 分類 / 英文羅馬拼音（a, e, i, o, u, no, su, tabe 等）
 */
export function matchesVocabSearch(word: VocabItem, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const wordKanji = word.kanji.toLowerCase();
  const wordHira = toHiraganaOnly(word.hiragana.toLowerCase());
  const wordMeaning = word.meaning.toLowerCase();
  const wordCategory = (word.category ?? '').toLowerCase();

  // 1. Direct match on Kanji, Hiragana/Katakana, Cantonese meaning, or Category
  const normalizedQ = toHiraganaOnly(q);
  if (
    wordKanji.includes(q) ||
    wordHira.includes(normalizedQ) ||
    wordMeaning.includes(q) ||
    wordCategory.includes(q)
  ) {
    return true;
  }

  // 2. Romaji-to-Hiragana match (e.g. "a" -> あ, "no" -> の, "su" -> す, "taberu" -> たべる)
  if (/[a-z]/.test(q)) {
    const kanaFinal = toHiraganaOnly(romajiToHiragana(q, true)).replace(/[a-z]/g, '');
    const kanaLive = toHiraganaOnly(romajiToHiragana(q, false)).replace(/[a-z]/g, '');

    if (kanaFinal && (wordHira.includes(kanaFinal) || toHiraganaOnly(wordKanji).includes(kanaFinal))) {
      return true;
    }
    if (kanaLive && (wordHira.includes(kanaLive) || toHiraganaOnly(wordKanji).includes(kanaLive))) {
      return true;
    }
  }

  return false;
}

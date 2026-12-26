/**
 * Real-time Romaji-to-Hiragana converter (WanaKana-style)
 * Allows learners to type real Japanese directly on any Latin keyboard without OS IME switching.
 */

const ROMAJI_MAP: Record<string, string> = {
  // 4-char & 3-char sequences
  ltsu: 'っ', xtsu: 'っ',
  sha: 'しゃ', shi: 'し', shu: 'しゅ', she: 'しぇ', sho: 'しょ',
  sya: 'しゃ', syi: 'しぃ', syu: 'しゅ', sye: 'しぇ', syo: 'しょ',
  cha: 'ちゃ', chi: 'ち', chu: 'ちゅ', che: 'ちぇ', cho: 'ちょ',
  tya: 'ちゃ', tyi: 'ちぃ', tyu: 'ちゅ', tye: 'ちぇ', tyo: 'ちょ',
  cya: 'ちゃ', cyu: 'ちゅ', cyo: 'ちょ',
  tsu: 'つ',
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ',
  zya: 'じゃ', zyu: 'じゅ', zyo: 'じょ',
  dya: 'ぢゃ', dyu: 'ぢゅ', dyo: 'ぢょ',
  ltu: 'っ', xtu: 'っ',
  lya: 'ゃ', lyu: 'ゅ', lyo: 'ょ',
  xya: 'ゃ', xyu: 'ゅ', xyo: 'ょ',
  dzu: 'づ',

  // 2-char sequences
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  sa: 'さ', si: 'し', su: 'す', se: 'せ', so: 'そ',
  ta: 'た', ti: 'ち', tu: 'つ', te: 'て', to: 'と',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', hu: 'ふ', fu: 'ふ', he: 'へ', ho: 'ほ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  wa: 'わ', wi: 'ゐ', we: 'ゑ', wo: 'を',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  za: 'ざ', zi: 'じ', ji: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ja: 'じゃ', ju: 'じゅ', je: 'じぇ', jo: 'じょ',
  nn: 'ん', "n'": 'ん',
  la: 'ぁ', li: 'ぃ', lu: 'ぅ', le: 'ぇ', lo: 'ぉ',
  xa: 'ぁ', xi: 'ぃ', xu: 'ぅ', xe: 'ぇ', xo: 'ぉ',

  // 1-char vowels & punctuation
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  '-': 'ー',
};

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o', 'y']);
const DOUBLE_CONSONANTS = new Set([
  'b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'm', 'p', 'r', 's', 't', 'w', 'z',
]);

/**
 * Convert romaji input incrementally into hiragana.
 * When `finalize` is true (e.g. on submit), trailing standalone `n` becomes `ん`.
 */
export function romajiToHiragana(input: string, finalize = false): string {
  const lower = input.toLowerCase();
  let out = '';
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];

    // Pass through non-ascii (already kana/kanji) or spaces
    if (ch < 'a' || ch > 'z') {
      if (ch === '-' && ROMAJI_MAP['-']) {
        out += ROMAJI_MAP['-'];
      } else if (ch === "'" && i > 0 && lower[i - 1] === 'n') {
        // already handled by n'
      } else {
        out += input[i];
      }
      i += 1;
      continue;
    }

    // Check 4, 3, 2 char matches
    let matched = false;
    for (const len of [4, 3, 2]) {
      if (i + len <= lower.length) {
        const chunk = lower.slice(i, i + len);
        if (ROMAJI_MAP[chunk]) {
          out += ROMAJI_MAP[chunk];
          i += len;
          matched = true;
          break;
        }
      }
    }
    if (matched) continue;

    // Handle double consonants (e.g. kk -> っ + k, tt -> っ + t, tch -> っ + ch)
    if (i + 1 < lower.length) {
      const next = lower[i + 1];
      if (ch === next && DOUBLE_CONSONANTS.has(ch)) {
        out += 'っ';
        i += 1;
        continue;
      }
      if (ch === 't' && lower.slice(i + 1, i + 3) === 'ch') {
        out += 'っ';
        i += 1;
        continue;
      }
    }

    // Handle 'n' followed by a consonant (not vowel/y/n)
    if (ch === 'n') {
      if (i + 1 < lower.length) {
        const next = lower[i + 1];
        if (next === "'") {
          out += 'ん';
          i += 2;
          continue;
        }
        if (next >= 'a' && next <= 'z' && !VOWELS.has(next) && next !== 'n') {
          out += 'ん';
          i += 1;
          continue;
        }
        if (next < 'a' || next > 'z') {
          out += 'ん';
          i += 1;
          continue;
        }
      } else if (finalize) {
        out += 'ん';
        i += 1;
        continue;
      }
    }

    // Single vowel match
    if (ROMAJI_MAP[ch]) {
      out += ROMAJI_MAP[ch];
      i += 1;
      continue;
    }

    // Keep pending consonant while user is still typing
    out += input[i];
    i += 1;
  }

  return out;
}

/**
 * Normalize Katakana to Hiragana and trim whitespace for fair answer comparison.
 */
export function normalizeJapaneseAnswer(input: string): string {
  const converted = romajiToHiragana(input.trim(), true);
  let normalized = '';
  for (const ch of converted) {
    const code = ch.charCodeAt(0);
    // Katakana range U+30A1..U+30F6 -> Hiragana U+3041..U+3096
    if (code >= 0x30a1 && code <= 0x30f6) {
      normalized += String.fromCharCode(code - 0x60);
    } else if (ch !== ' ' && ch !== '　' && ch !== '。' && ch !== '、') {
      normalized += ch;
    }
  }
  return normalized;
}

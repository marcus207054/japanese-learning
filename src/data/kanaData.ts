import { KanaChar } from '../types';

export const BASIC_KANA: KanaChar[] = [
  // A-row
  { hiragana: 'あ', katakana: 'ア', romaji: 'a', row: 'a', group: 'basic' },
  { hiragana: 'い', katakana: 'イ', romaji: 'i', row: 'a', group: 'basic' },
  { hiragana: 'う', katakana: 'ウ', romaji: 'u', row: 'a', group: 'basic' },
  { hiragana: 'え', katakana: 'エ', romaji: 'e', row: 'a', group: 'basic' },
  { hiragana: 'お', katakana: 'オ', romaji: 'o', row: 'a', group: 'basic' },
  // K-row
  { hiragana: 'か', katakana: 'カ', romaji: 'ka', row: 'k', group: 'basic' },
  { hiragana: 'き', katakana: 'キ', romaji: 'ki', row: 'k', group: 'basic' },
  { hiragana: 'く', katakana: 'ク', romaji: 'ku', row: 'k', group: 'basic' },
  { hiragana: 'け', katakana: 'ケ', romaji: 'ke', row: 'k', group: 'basic' },
  { hiragana: 'こ', katakana: 'コ', romaji: 'ko', row: 'k', group: 'basic' },
  // S-row
  { hiragana: 'さ', katakana: 'サ', romaji: 'sa', row: 's', group: 'basic' },
  { hiragana: 'し', katakana: 'シ', romaji: 'shi', row: 's', group: 'basic' },
  { hiragana: 'す', katakana: 'ス', romaji: 'su', row: 's', group: 'basic' },
  { hiragana: 'せ', katakana: 'セ', romaji: 'se', row: 's', group: 'basic' },
  { hiragana: 'そ', katakana: 'ソ', romaji: 'so', row: 's', group: 'basic' },
  // T-row
  { hiragana: 'た', katakana: 'タ', romaji: 'ta', row: 't', group: 'basic' },
  { hiragana: 'ち', katakana: 'チ', romaji: 'chi', row: 't', group: 'basic' },
  { hiragana: 'つ', katakana: 'ツ', romaji: 'tsu', row: 't', group: 'basic' },
  { hiragana: 'て', katakana: 'テ', romaji: 'te', row: 't', group: 'basic' },
  { hiragana: 'と', katakana: 'ト', romaji: 'to', row: 't', group: 'basic' },
  // N-row
  { hiragana: 'な', katakana: 'ナ', romaji: 'na', row: 'n', group: 'basic' },
  { hiragana: 'に', katakana: 'ニ', romaji: 'ni', row: 'n', group: 'basic' },
  { hiragana: 'ぬ', katakana: 'ヌ', romaji: 'nu', row: 'n', group: 'basic' },
  { hiragana: 'ね', katakana: 'ネ', romaji: 'ne', row: 'n', group: 'basic' },
  { hiragana: 'の', katakana: 'ノ', romaji: 'no', row: 'n', group: 'basic' },
  // H-row
  { hiragana: 'は', katakana: 'ハ', romaji: 'ha', row: 'h', group: 'basic' },
  { hiragana: 'ひ', katakana: 'ヒ', romaji: 'hi', row: 'h', group: 'basic' },
  { hiragana: 'ふ', katakana: 'フ', romaji: 'fu', row: 'h', group: 'basic' },
  { hiragana: 'へ', katakana: 'ヘ', romaji: 'he', row: 'h', group: 'basic' },
  { hiragana: 'ほ', katakana: 'ホ', romaji: 'ho', row: 'h', group: 'basic' },
  // M-row
  { hiragana: 'ま', katakana: 'マ', romaji: 'ma', row: 'm', group: 'basic' },
  { hiragana: 'み', katakana: 'ミ', romaji: 'mi', row: 'm', group: 'basic' },
  { hiragana: 'む', katakana: 'ム', romaji: 'mu', row: 'm', group: 'basic' },
  { hiragana: 'め', katakana: 'メ', romaji: 'me', row: 'm', group: 'basic' },
  { hiragana: 'も', katakana: 'モ', romaji: 'mo', row: 'm', group: 'basic' },
  // Y-row
  { hiragana: 'や', katakana: 'ヤ', romaji: 'ya', row: 'y', group: 'basic' },
  { hiragana: 'ゆ', katakana: 'ユ', romaji: 'yu', row: 'y', group: 'basic' },
  { hiragana: 'よ', katakana: 'ヨ', romaji: 'yo', row: 'y', group: 'basic' },
  // R-row
  { hiragana: 'ら', katakana: 'ラ', romaji: 'ra', row: 'r', group: 'basic' },
  { hiragana: 'り', katakana: 'リ', romaji: 'ri', row: 'r', group: 'basic' },
  { hiragana: 'る', katakana: 'ル', romaji: 'ru', row: 'r', group: 'basic' },
  { hiragana: 'れ', katakana: 'レ', romaji: 're', row: 'r', group: 'basic' },
  { hiragana: 'ろ', katakana: 'ロ', romaji: 'ro', row: 'r', group: 'basic' },
  // W-row & N
  { hiragana: 'わ', katakana: 'ワ', romaji: 'wa', row: 'w', group: 'basic' },
  { hiragana: 'を', katakana: 'ヲ', romaji: 'wo', row: 'w', group: 'basic' },
  { hiragana: 'ん', katakana: 'ン', romaji: 'n', row: 'w', group: 'basic' },
];

export const DAKUTEN_KANA: KanaChar[] = [
  // G-row
  { hiragana: 'が', katakana: 'ガ', romaji: 'ga', row: 'g', group: 'dakuten' },
  { hiragana: 'ぎ', katakana: 'ギ', romaji: 'gi', row: 'g', group: 'dakuten' },
  { hiragana: 'ぐ', katakana: 'グ', romaji: 'gu', row: 'g', group: 'dakuten' },
  { hiragana: 'げ', katakana: 'ゲ', romaji: 'ge', row: 'g', group: 'dakuten' },
  { hiragana: 'ご', katakana: 'ゴ', romaji: 'go', row: 'g', group: 'dakuten' },
  // Z-row
  { hiragana: 'ざ', katakana: 'ザ', romaji: 'za', row: 'z', group: 'dakuten' },
  { hiragana: 'じ', katakana: 'ジ', romaji: 'ji', row: 'z', group: 'dakuten' },
  { hiragana: 'ず', katakana: 'ズ', romaji: 'zu', row: 'z', group: 'dakuten' },
  { hiragana: 'ぜ', katakana: 'ゼ', romaji: 'ze', row: 'z', group: 'dakuten' },
  { hiragana: 'ぞ', katakana: 'ゾ', romaji: 'zo', row: 'z', group: 'dakuten' },
  // D-row
  { hiragana: 'だ', katakana: 'ダ', romaji: 'da', row: 'd', group: 'dakuten' },
  { hiragana: 'ぢ', katakana: 'ヂ', romaji: 'ji', row: 'd', group: 'dakuten' },
  { hiragana: 'づ', katakana: 'ヅ', romaji: 'zu', row: 'd', group: 'dakuten' },
  { hiragana: 'で', katakana: 'デ', romaji: 'de', row: 'd', group: 'dakuten' },
  { hiragana: 'ど', katakana: 'ド', romaji: 'do', row: 'd', group: 'dakuten' },
  // B-row
  { hiragana: 'ば', katakana: 'バ', romaji: 'ba', row: 'b', group: 'dakuten' },
  { hiragana: 'び', katakana: 'ビ', romaji: 'bi', row: 'b', group: 'dakuten' },
  { hiragana: 'ぶ', katakana: 'ブ', romaji: 'bu', row: 'b', group: 'dakuten' },
  { hiragana: 'べ', katakana: 'ベ', romaji: 'be', row: 'b', group: 'dakuten' },
  { hiragana: 'ぼ', katakana: 'ボ', romaji: 'bo', row: 'b', group: 'dakuten' },
  // P-row (Handakuten)
  { hiragana: 'ぱ', katakana: 'パ', romaji: 'pa', row: 'p', group: 'dakuten' },
  { hiragana: 'ぴ', katakana: 'ピ', romaji: 'pi', row: 'p', group: 'dakuten' },
  { hiragana: 'ぷ', katakana: 'プ', romaji: 'pu', row: 'p', group: 'dakuten' },
  { hiragana: 'ぺ', katakana: 'ペ', romaji: 'pe', row: 'p', group: 'dakuten' },
  { hiragana: 'ぽ', katakana: 'ポ', romaji: 'po', row: 'p', group: 'dakuten' },
];

export const YOON_KANA: KanaChar[] = [
  { hiragana: 'きゃ', katakana: 'キャ', romaji: 'kya', row: 'ky', group: 'yoon' },
  { hiragana: 'きゅ', katakana: 'キュ', romaji: 'kyu', row: 'ky', group: 'yoon' },
  { hiragana: 'きょ', katakana: 'キョ', romaji: 'kyo', row: 'ky', group: 'yoon' },
  { hiragana: 'しゃ', katakana: 'シャ', romaji: 'sha', row: 'sh', group: 'yoon' },
  { hiragana: 'しゅ', katakana: 'シュ', romaji: 'shu', row: 'sh', group: 'yoon' },
  { hiragana: 'しょ', katakana: 'ショ', romaji: 'sho', row: 'sh', group: 'yoon' },
  { hiragana: 'ちゃ', katakana: 'チャ', romaji: 'cha', row: 'ch', group: 'yoon' },
  { hiragana: 'ちゅ', katakana: 'チュ', romaji: 'chu', row: 'ch', group: 'yoon' },
  { hiragana: 'ちょ', katakana: 'チョ', romaji: 'cho', row: 'ch', group: 'yoon' },
  { hiragana: 'にゃ', katakana: 'ニャ', romaji: 'nya', row: 'ny', group: 'yoon' },
  { hiragana: 'にゅ', katakana: 'ニュ', romaji: 'nyu', row: 'ny', group: 'yoon' },
  { hiragana: 'にょ', katakana: 'ニョ', romaji: 'nyo', row: 'ny', group: 'yoon' },
  { hiragana: 'ひゃ', katakana: 'ヒャ', romaji: 'hya', row: 'hy', group: 'yoon' },
  { hiragana: 'ひゅ', katakana: 'ヒュ', romaji: 'hyu', row: 'hy', group: 'yoon' },
  { hiragana: 'ひょ', katakana: 'ヒョ', romaji: 'hyo', row: 'hy', group: 'yoon' },
  { hiragana: 'みゃ', katakana: 'ミャ', romaji: 'mya', row: 'my', group: 'yoon' },
  { hiragana: 'みゅ', katakana: 'ミュ', romaji: 'myu', row: 'my', group: 'yoon' },
  { hiragana: 'みょ', katakana: 'ミョ', romaji: 'myo', row: 'my', group: 'yoon' },
  { hiragana: 'りゃ', katakana: 'リャ', romaji: 'rya', row: 'ry', group: 'yoon' },
  { hiragana: 'りゅ', katakana: 'リュ', romaji: 'ryu', row: 'ry', group: 'yoon' },
  { hiragana: 'りょ', katakana: 'リョ', romaji: 'ryo', row: 'ry', group: 'yoon' },
  { hiragana: 'ぎゃ', katakana: 'ギャ', romaji: 'gya', row: 'gy', group: 'yoon' },
  { hiragana: 'ぎゅ', katakana: 'ギュ', romaji: 'gyu', row: 'gy', group: 'yoon' },
  { hiragana: 'ぎょ', katakana: 'ギョ', romaji: 'gyo', row: 'gy', group: 'yoon' },
  { hiragana: 'じゃ', katakana: 'ジャ', romaji: 'ja', row: 'j', group: 'yoon' },
  { hiragana: 'じゅ', katakana: 'ジュ', romaji: 'ju', row: 'j', group: 'yoon' },
  { hiragana: 'じょ', katakana: 'ジョ', romaji: 'jo', row: 'j', group: 'yoon' },
  { hiragana: 'びゃ', katakana: 'ビャ', romaji: 'bya', row: 'by', group: 'yoon' },
  { hiragana: 'びゅ', katakana: 'ビュ', romaji: 'byu', row: 'by', group: 'yoon' },
  { hiragana: 'びょ', katakana: 'ビョ', romaji: 'byo', row: 'by', group: 'yoon' },
  { hiragana: 'ぴゃ', katakana: 'ピャ', romaji: 'pya', row: 'py', group: 'yoon' },
  { hiragana: 'ぴゅ', katakana: 'ピュ', romaji: 'pyu', row: 'py', group: 'yoon' },
  { hiragana: 'ぴょ', katakana: 'ピョ', romaji: 'pyo', row: 'py', group: 'yoon' },
];

export const ALL_KANA: KanaChar[] = [...BASIC_KANA, ...DAKUTEN_KANA, ...YOON_KANA];

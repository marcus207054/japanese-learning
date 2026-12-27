import { JLPTLevel } from '../types';

export interface MilestoneExamDef {
  id: string;
  order: number; // 1..6
  level: JLPTLevel;
  afterChapterOrder: number; // Appears right after this chapter in the roadmap
  fromChapterOrder: number; // Primary syllabus range start
  toChapterOrder: number; // Primary syllabus range end
  includeEarlierRefresher: boolean; // Also pull ~20% review from chapters < fromChapterOrder
  questionCount: number;
  maxHearts: number;
  title: string;
  subtitle: string;
  badge: string;
  bossName: string;
  bossEmoji: string;
  color: string;
}

/**
 * 6 大「階段綜合大考（Milestone Grand Exams）」
 * 並非死板每固定幾課一考，而係按日文文法知識模塊嘅自然結點設置：
 * - N5：第 5 課後（名詞・時間・存在・形容詞）→ 第 9 課後（核心動詞活用）→ 第 12 課後（N5 卒業總考）
 * - N4：第 16 課後（可能・意向・授受・て形補助）→ 第 21 課後（自他・引用・推測・條件）→ 第 24 課後（N4 終極卒業大考）
 */
export const MILESTONE_EXAMS: MilestoneExamDef[] = [
  {
    id: 'ms-01',
    order: 1,
    level: 'N5',
    afterChapterOrder: 5,
    fromChapterOrder: 1,
    toChapterOrder: 5,
    includeEarlierRefresher: false,
    questionCount: 36,
    maxHearts: 7,
    title: '階段大考 I：基礎句型、助詞與形容詞大檢閱',
    subtitle: '綜合考核第 1–5 課全部詞彙、助詞（は/の/を/に/で/へ/から〜まで）、存在（ある・いる）、動詞ます系同 い／な形容詞！',
    badge: '第 1–5 課綜合 · 36 題',
    bossName: '基礎試煉官・白虎',
    bossEmoji: '🐯',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'ms-02',
    order: 2,
    level: 'N5',
    afterChapterOrder: 9,
    fromChapterOrder: 1,
    toChapterOrder: 9,
    includeEarlierRefresher: false,
    questionCount: 42,
    maxHearts: 8,
    title: '階段大考 II：N5 動詞活用心臟大突破',
    subtitle: '涵蓋第 1–9 課！重點連環抽考五段／一段分辨、たい形、て形四大句型、普通形（ない・た・なかった）同前面助詞複習！',
    badge: '第 1–9 課綜合 · 42 題',
    bossName: '活用大將軍・雷獅',
    bossEmoji: '🦁',
    color: 'from-sky-500 to-indigo-600',
  },
  {
    id: 'ms-03',
    order: 3,
    level: 'N5',
    afterChapterOrder: 12,
    fromChapterOrder: 1,
    toChapterOrder: 12,
    includeEarlierRefresher: false,
    questionCount: 50,
    maxHearts: 8,
    title: 'N5 卒業綜合總大考（全 N5 範圍）',
    subtitle: '跨越 N5 嘅終極試煉！全面隨機抽考第 1–12 課全部 N5 詞彙、10 種時態與全部 N5 核心文法（含比較・原因轉折・時間順序・名詞化）！',
    badge: '全 N5（第 1–12 課）· 50 題',
    bossName: 'N5 總師範・紅蓮達摩',
    bossEmoji: '🏮',
    color: 'from-amber-500 via-orange-500 to-rose-600',
  },
  {
    id: 'ms-04',
    order: 4,
    level: 'N4',
    afterChapterOrder: 16,
    fromChapterOrder: 13,
    toChapterOrder: 16,
    includeEarlierRefresher: true,
    questionCount: 42,
    maxHearts: 8,
    title: '階段大考 III：N4 能力・意向・授受與補助動詞',
    subtitle: '涵蓋第 13–16 課全部新 N4 核心（可能形・意向形・授受幫忙・てみる／てしまう／ていく／てくる）＋ N5 經典複習！',
    badge: '第 13–16 課 + N5 複習 · 42 題',
    bossName: 'N4 進階門神・青龍',
    bossEmoji: '🐲',
    color: 'from-indigo-600 to-cyan-600',
  },
  {
    id: 'ms-05',
    order: 5,
    level: 'N4',
    afterChapterOrder: 21,
    fromChapterOrder: 13,
    toChapterOrder: 21,
    includeEarlierRefresher: true,
    questionCount: 46,
    maxHearts: 8,
    title: '階段大考 IV：自他動詞・引用・推測與條件句總匯',
    subtitle: '涵蓋第 13–21 課！一次考齊自他動詞配對、てある／ておく、引用與 かどうか、兩個 そうだ／ようだ／はずだ 同 ば・たら・なら・と・のに・ので！',
    badge: '第 13–21 課綜合 · 46 題',
    bossName: '文法迷宮主宰・九尾狐',
    bossEmoji: '🦊',
    color: 'from-purple-600 to-pink-600',
  },
  {
    id: 'ms-06',
    order: 6,
    level: 'N4',
    afterChapterOrder: 24,
    fromChapterOrder: 1,
    toChapterOrder: 24,
    includeEarlierRefresher: false,
    questionCount: 54,
    maxHearts: 9,
    title: 'N4 卒業終極總大考（50音 → N5 → N4 全範圍）',
    subtitle: '言葉道場最高段位試煉！橫跨全部 24 課、1,571 詞、22 種活用與全部 N5＋N4 文法（義務・難易・被動使役・命令禁止・職場敬語）！',
    badge: '全 24 課終極總考 · 54 題',
    bossName: '道場大宗師・黃金天狗',
    bossEmoji: '👑',
    color: 'from-yellow-500 via-amber-500 to-red-600',
  },
];

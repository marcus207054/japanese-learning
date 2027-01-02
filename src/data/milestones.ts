import { JLPTLevel } from '../types';

export interface MilestoneTrackDef {
  id: string; // e.g., 'ms-02-recent' | 'ms-02-overall'
  kind: 'recent' | 'overall';
  label: string; // e.g., '第 6–9 課階段聚焦' | '第 1–9 課累積總考'
  fromChapterOrder: number;
  toChapterOrder: number;
  questionCount: number; // 36 for recent / single-track; 50 for overall cumulative
  maxHearts: number;
}

export interface MilestoneExamDef {
  id: string;
  order: number; // 1..6
  level: JLPTLevel;
  afterChapterOrder: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  bossName: string;
  bossEmoji: string;
  color: string;
  tracks: MilestoneTrackDef[];
}

/**
 * 6 大「階段綜合大考（Milestone Grand Exams）」
 * - 直接以特色底色卡片融入 24 課網格（唔會切斷視覺排版）
 * - 第 2–6 場均設有「雙軌模式」：
 *   1. 階段聚焦（最新一段章節）：每科 36 題
 *   2. 累積總考（第 1 課至今全範圍）：每科 50 題
 * - 每軌同樣包含 3 項主試（詞彙試／時態文法試／綜合 Boss 戰）＋ 1 項可選 AI 情景挑戰！
 */
export const MILESTONE_EXAMS: MilestoneExamDef[] = [
  {
    id: 'ms-01',
    order: 1,
    level: 'N5',
    afterChapterOrder: 5,
    title: '階段大考 I：基礎句型、助詞與形容詞',
    shortTitle: '階段大考 I（第1–5課）',
    subtitle: '總結第 1–5 課全部名詞句、基礎助詞、時間、存在與 い／な形容詞！',
    bossName: '初段花札・基礎檢定官',
    bossEmoji: '🎴',
    color: 'from-amber-500 to-orange-500',
    tracks: [
      {
        id: 'ms-01-overall',
        kind: 'overall',
        label: '第 1–5 課綜合（36題）',
        fromChapterOrder: 1,
        toChapterOrder: 5,
        questionCount: 36,
        maxHearts: 7,
      },
    ],
  },
  {
    id: 'ms-02',
    order: 2,
    level: 'N5',
    afterChapterOrder: 9,
    title: '階段大考 II：N5 動詞活用核心',
    shortTitle: '階段大考 II（第6–9 / 1–9課）',
    subtitle: '檢驗五段／一段分辨、たい形、て形與普通形，可選聚焦第 6–9 課或累積第 1–9 課！',
    bossName: '和扇流轉・活用檢定官',
    bossEmoji: '🪭',
    color: 'from-amber-500 to-rose-500',
    tracks: [
      {
        id: 'ms-02-recent',
        kind: 'recent',
        label: '最新階段：第 6–9 課（36題）',
        fromChapterOrder: 6,
        toChapterOrder: 9,
        questionCount: 36,
        maxHearts: 7,
      },
      {
        id: 'ms-02-overall',
        kind: 'overall',
        label: '累積總考：第 1–9 課（50題）',
        fromChapterOrder: 1,
        toChapterOrder: 9,
        questionCount: 50,
        maxHearts: 8,
      },
    ],
  },
  {
    id: 'ms-03',
    order: 3,
    level: 'N5',
    afterChapterOrder: 12,
    title: 'N5 卒業綜合總大考',
    shortTitle: 'N5 卒業總考（第10–12 / 全N5）',
    subtitle: 'N5 終極大檢閱！可先考第 10–12 課聚焦試，再挑戰全 N5（第 1–12 課）50 題總考！',
    bossName: 'N5 卒業祭・道場總師範',
    bossEmoji: '🏮',
    color: 'from-orange-500 to-red-600',
    tracks: [
      {
        id: 'ms-03-recent',
        kind: 'recent',
        label: '最新階段：第 10–12 課（36題）',
        fromChapterOrder: 10,
        toChapterOrder: 12,
        questionCount: 36,
        maxHearts: 7,
      },
      {
        id: 'ms-03-overall',
        kind: 'overall',
        label: '全 N5 總考：第 1–12 課（50題）',
        fromChapterOrder: 1,
        toChapterOrder: 12,
        questionCount: 50,
        maxHearts: 8,
      },
    ],
  },
  {
    id: 'ms-04',
    order: 4,
    level: 'N4',
    afterChapterOrder: 16,
    title: '階段大考 III：可能・意向・授受與補助動詞',
    shortTitle: '階段大考 III（第13–16 / 1–16課）',
    subtitle: 'N4 前半段大考！可聚焦第 13–16 課或累積第 1–16 課跨級總檢閱！',
    bossName: '鯉躍龍門・N4 前段檢定官',
    bossEmoji: '🎏',
    color: 'from-amber-500 to-indigo-600',
    tracks: [
      {
        id: 'ms-04-recent',
        kind: 'recent',
        label: '最新階段：第 13–16 課（36題）',
        fromChapterOrder: 13,
        toChapterOrder: 16,
        questionCount: 36,
        maxHearts: 7,
      },
      {
        id: 'ms-04-overall',
        kind: 'overall',
        label: '累積總考：第 1–16 課（50題）',
        fromChapterOrder: 1,
        toChapterOrder: 16,
        questionCount: 50,
        maxHearts: 8,
      },
    ],
  },
  {
    id: 'ms-05',
    order: 5,
    level: 'N4',
    afterChapterOrder: 21,
    title: '階段大考 IV：自他・引用・推測與條件句',
    shortTitle: '階段大考 IV（第17–21 / 1–21課）',
    subtitle: '攻克 N4 最核心文法群！支援第 17–21 課聚焦試同第 1–21 課大累積總考！',
    bossName: '列島縱橫・文法總檢定官',
    bossEmoji: '🗾',
    color: 'from-fuchsia-600 to-amber-500',
    tracks: [
      {
        id: 'ms-05-recent',
        kind: 'recent',
        label: '最新階段：第 17–21 課（36題）',
        fromChapterOrder: 17,
        toChapterOrder: 21,
        questionCount: 36,
        maxHearts: 7,
      },
      {
        id: 'ms-05-overall',
        kind: 'overall',
        label: '累積總考：第 1–21 課（50題）',
        fromChapterOrder: 1,
        toChapterOrder: 21,
        questionCount: 50,
        maxHearts: 8,
      },
    ],
  },
  {
    id: 'ms-06',
    order: 6,
    level: 'N4',
    afterChapterOrder: 24,
    title: 'N4 卒業終極總大考',
    shortTitle: 'N4 終極總考（第22–24 / 全24課）',
    subtitle: '言葉道場最高段位試煉！可考第 22–24 課或橫跨全 24 課 1,571 詞終極總考！',
    bossName: '免許皆傳・言葉道場大宗師',
    bossEmoji: '🎌',
    color: 'from-yellow-500 to-red-600',
    tracks: [
      {
        id: 'ms-06-recent',
        kind: 'recent',
        label: '最新階段：第 22–24 課（36題）',
        fromChapterOrder: 22,
        toChapterOrder: 24,
        questionCount: 36,
        maxHearts: 7,
      },
      {
        id: 'ms-06-overall',
        kind: 'overall',
        label: '全範圍終極總考：第 1–24 課（50題）',
        fromChapterOrder: 1,
        toChapterOrder: 24,
        questionCount: 50,
        maxHearts: 9,
      },
    ],
  },
];

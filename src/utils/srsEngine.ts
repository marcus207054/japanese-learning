import { SRSCardState } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;

export function updateSRSCard(
  existing: SRSCardState | undefined,
  itemId: string,
  correct: boolean,
  qualityOverride?: number
): SRSCardState {
  const now = Date.now();
  const quality = qualityOverride ?? (correct ? 4 : 1);

  const prev: SRSCardState = existing ?? {
    itemId,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: now,
    correctCount: 0,
    wrongCount: 0,
  };

  let { easeFactor, intervalDays, repetitions } = prev;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0.25; // 6小時後再重溫
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 4;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    Number((easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
  );

  return {
    itemId,
    easeFactor,
    intervalDays,
    repetitions,
    nextReviewAt: now + intervalDays * DAY_MS,
    lastReviewedAt: now,
    correctCount: prev.correctCount + (correct ? 1 : 0),
    wrongCount: prev.wrongCount + (correct ? 0 : 1),
  };
}

export function isCardDue(card: SRSCardState | undefined, now = Date.now()): boolean {
  if (!card) return true;
  return card.nextReviewAt <= now;
}

export function getMasteryRank(card: SRSCardState | undefined): {
  label: string;
  tier: number;
  colorClass: string;
} {
  if (!card || card.repetitions === 0) {
    return { label: '新學', tier: 0, colorClass: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' };
  }
  if (card.repetitions === 1) {
    return { label: '學徒', tier: 1, colorClass: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-200' };
  }
  if (card.repetitions <= 3) {
    return { label: '熟手', tier: 2, colorClass: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-200' };
  }
  if (card.repetitions <= 5) {
    return { label: '達人', tier: 3, colorClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200' };
  }
  return { label: '師範', tier: 4, colorClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200' };
}

export function getPlayerRank(xp: number): {
  title: string;
  jpTitle: string;
  level: number;
  maxLevel: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const MAX_LEVEL = 50;
  const tiers = [
    { title: '50音畢業生', jpTitle: '入門生' },        // Lv 1-5
    { title: 'N5 探索者', jpTitle: '初級見習い' },     // Lv 6-10
    { title: '助詞馴獸師', jpTitle: '助詞使い' },      // Lv 11-15
    { title: 'て形達人', jpTitle: 'て形達人' },        // Lv 16-20
    { title: 'N5 制霸者', jpTitle: 'N5挑戦者' },       // Lv 21-25
    { title: '活用浪人', jpTitle: '活用浪人' },        // Lv 26-30
    { title: 'N4 先鋒', jpTitle: 'N4先鋒' },           // Lv 31-35
    { title: '語態征服者', jpTitle: 'N4精鋭' },        // Lv 36-40
    { title: '道場準師範', jpTitle: '師範代' },        // Lv 41-45
    { title: '言葉大師範', jpTitle: '言葉の大師範' },  // Lv 46-50
  ];

  // Smooth progressive RPG curve: Lv.1=0, Lv.2=165, Lv.5=1200, Lv.10=4725, Lv.25=28800, Lv.50=113925
  const xpForLevel = (lv: number) => Math.round(120 * (lv - 1) + 45 * (lv - 1) * (lv - 1));

  let level = 1;
  for (let lv = 1; lv <= MAX_LEVEL; lv++) {
    if (xp >= xpForLevel(lv)) {
      level = lv;
    } else {
      break;
    }
  }

  const tierIndex = Math.min(tiers.length - 1, Math.floor((level - 1) / 5));
  const currentTier = tiers[tierIndex];
  const currentMin = xpForLevel(level);
  const nextLevelXp = level < MAX_LEVEL ? xpForLevel(level + 1) : currentMin;
  const span = Math.max(1, nextLevelXp - currentMin);
  const progressPercent =
    level >= MAX_LEVEL ? 100 : Math.min(100, Math.round(((xp - currentMin) / span) * 100));

  return {
    title: currentTier.title,
    jpTitle: currentTier.jpTitle,
    level,
    maxLevel: MAX_LEVEL,
    nextLevelXp,
    progressPercent,
  };
}

import { TestGrade } from '../types';

export const GRADE_POINTS: Record<TestGrade, number> = {
  'A+': 5,
  A: 4,
  B: 3,
  C: 2,
  F: 0,
};

export interface GradeMeta {
  grade: TestGrade;
  sealChar: string;
  label: string;
  description: string;
}

export const GRADE_META: Record<TestGrade, GradeMeta> = {
  'A+': {
    grade: 'A+',
    sealChar: '極',
    label: '完美全對',
    description: '0 錯題完美通關！師範級實力！',
  },
  A: {
    grade: 'A',
    sealChar: '優',
    label: '優秀過關',
    description: '僅錯 1–2 題，表現非常出色！',
  },
  B: {
    grade: 'B',
    sealChar: '良',
    label: '良好過關',
    description: '錯 3 題，基礎穩固，再練下就拎 A！',
  },
  C: {
    grade: 'C',
    sealChar: '可',
    label: '合格過關',
    description: '錯 4 題或以上但成功守住血量過關！',
  },
  F: {
    grade: 'F',
    sealChar: '再',
    label: '血量歸零',
    description: '所有心心已用完，溫完錯題庫再挑戰！',
  },
};

/**
 * 根據錯題數同有冇用晒所有心心計算單項測驗評級：
 * - 用晒所有心心（失敗）→ F
 * - 過關 0 錯 → A+
 * - 過關錯 1–2 題 → A
 * - 過關錯 3 題 → B
 * - 過關錯 4 題或以上 → C
 */
export function calculateTestGrade(wrongCount: number, failedAllHearts: boolean): TestGrade {
  if (failedAllHearts) return 'F';
  if (wrongCount <= 0) return 'A+';
  if (wrongCount <= 2) return 'A';
  if (wrongCount === 3) return 'B';
  return 'C';
}

/**
 * 比較兩個評級，保留較高嗰個（重考拎更高分會升級，重考失手唔會洗走已考到嘅高分印章）
 */
export function pickHigherGrade(existing: TestGrade | undefined, incoming: TestGrade): TestGrade {
  if (!existing) return incoming;
  return GRADE_POINTS[incoming] >= GRADE_POINTS[existing] ? incoming : existing;
}

/**
 * 計算成個章節（Unit）嘅綜合印章評級：
 * - 普通章節：取 詞彙試 ＋ 時態試 ＋ Boss戰 三科平均
 * - 詞彙專攻章節：取 詞彙試 ＋ Boss戰 兩科平均
 * - 必須「全部必考項目都已經通過（唔可以有未考或 F）」先會蓋上「單元總評」印章，否則保持 WIP！
 */
export function calculateUnitAverageGrade(
  grades: { vocab?: TestGrade; tense?: TestGrade; boss?: TestGrade } | undefined,
  isVocabOnly?: boolean,
  passed?: { vocab?: boolean; tense?: boolean; boss?: boolean }
): TestGrade | null {
  if (!grades) return null;

  if (passed) {
    const allPassed = isVocabOnly
      ? Boolean(passed.vocab && passed.boss)
      : Boolean(passed.vocab && passed.tense && passed.boss);
    if (!allPassed) return null;
  }

  const required = isVocabOnly
    ? [grades.vocab, grades.boss]
    : [grades.vocab, grades.tense, grades.boss];

  if (required.some((g) => !g || g === 'F')) return null;
  const validGrades = required as TestGrade[];

  const avg =
    validGrades.reduce((sum, g) => sum + GRADE_POINTS[g], 0) / validGrades.length;

  if (avg >= 4.75) return 'A+';
  if (avg >= 3.65) return 'A';
  if (avg >= 2.65) return 'B';
  if (avg >= 1.5) return 'C';
  return 'F';
}

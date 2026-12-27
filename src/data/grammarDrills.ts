import { CHAPTERS } from './chapters';
import { GrammarDrillItem, N5_GRAMMAR_DRILLS } from './grammarDrillsN5';
import { N4_GRAMMAR_DRILLS } from './grammarDrillsN4';

export type { GrammarDrillItem };

export const ALL_GRAMMAR_DRILLS: GrammarDrillItem[] = [
  ...N5_GRAMMAR_DRILLS,
  ...N4_GRAMMAR_DRILLS,
];

export interface GrammarConceptGroup {
  conceptId: string;
  chapterOrder: number;
  label: string;
  items: GrammarDrillItem[];
}

export function getChapterGrammarConcepts(chapterOrder: number): GrammarConceptGroup[] {
  const map = new Map<string, GrammarConceptGroup>();
  for (const item of ALL_GRAMMAR_DRILLS) {
    if (item.chapterOrder !== chapterOrder) continue;
    const existing = map.get(item.conceptId);
    if (existing) {
      existing.items.push(item);
    } else {
      map.set(item.conceptId, {
        conceptId: item.conceptId,
        chapterOrder: item.chapterOrder,
        label: item.conceptLabel,
        items: [item],
      });
    }
  }
  return Array.from(map.values());
}

export function getCumulativeGrammarDrills(chapterOrder: number): GrammarDrillItem[] {
  return ALL_GRAMMAR_DRILLS.filter((d) => d.chapterOrder <= chapterOrder);
}

/**
 * 計算某一課「時態與文法專項測驗」涵蓋嘅全部概念數與建議題數：
 * - 包含本課所有文法／助詞概念 ＋ 本課新增嘅動詞／形容詞活用概念
 * - 每個概念最少出 6 題，總題數最少 24 題，全部隨機打亂！
 */
export function getChapterTenseTestPlan(chapterOrder: number): {
  conceptLabels: string[];
  questionsPerConcept: number;
  totalQuestions: number;
} {
  const ch = CHAPTERS.find((c) => c.order === chapterOrder);
  if (!ch || ch.isVocabOnly) {
    return { conceptLabels: [], questionsPerConcept: 6, totalQuestions: 24 };
  }

  const grammarConcepts = getChapterGrammarConcepts(chapterOrder);
  const newForms = ch.newForms.filter((f) => f !== 'dictionary');

  const labels: string[] = [
    ...grammarConcepts.map((g) => g.label),
    ...newForms.map((f) => `動詞活用（${f}）`),
  ];

  // For adjective-focused chapters (Ch 4 い-adj / Ch 5 な-adj) or grammar chapters with 3 concepts,
  // also include 1 dynamic conjugation concept so total >= 4 concepts (24+ questions)
  if (chapterOrder === 4) {
    labels.push('い形容詞動態活用變化');
  } else if (chapterOrder === 5) {
    labels.push('な形容詞動態活用變化');
  } else if (labels.length < 4) {
    labels.push('已學動詞時態綜合活用');
  }

  const questionsPerConcept = 6;
  const totalQuestions = Math.max(24, labels.length * questionsPerConcept);
  return {
    conceptLabels: labels,
    questionsPerConcept,
    totalQuestions,
  };
}

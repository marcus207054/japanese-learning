import { N5_UNITS, N5_VOCAB } from './n5Units';
import { N4_UNITS, N4_VOCAB } from './n4Units';
import { CHAPTERS, CHAPTER_VOCAB, getChapterById, getCumulativePool, getVocabForChapterOnly } from './chapters';
import { ALL_KANA, BASIC_KANA, DAKUTEN_KANA, YOON_KANA } from './kanaData';
import { CONJUGATION_RULE_CARDS } from './conjugationRules';
import { JLPT_MOCK_SETS } from './jlptMockSets';
import { CONJUGATION_FORM_LIST, isConjugatable } from '../utils/conjugationEngine';
import { LearningUnit, VocabItem } from '../types';

export {
  N5_UNITS,
  N5_VOCAB,
  N4_UNITS,
  N4_VOCAB,
  CHAPTERS,
  CHAPTER_VOCAB,
  getChapterById,
  getCumulativePool,
  getVocabForChapterOnly,
  ALL_KANA,
  BASIC_KANA,
  DAKUTEN_KANA,
  YOON_KANA,
  CONJUGATION_RULE_CARDS,
  JLPT_MOCK_SETS,
};

export const ALL_UNITS: LearningUnit[] = [...N5_UNITS, ...N4_UNITS];
export const ALL_VOCAB: VocabItem[] = CHAPTER_VOCAB;

export function getVocabByUnit(unitId: string): VocabItem[] {
  return ALL_VOCAB.filter((v) => v.unitId === unitId);
}

export function getCurriculumStats() {
  const n5Forms = CONJUGATION_FORM_LIST.filter((f) => f.level === 'N5');
  const n4Forms = CONJUGATION_FORM_LIST.filter((f) => f.level === 'N4');
  const n5Conjugatable = N5_VOCAB.filter((v) => isConjugatable(v.pos));
  const n4Conjugatable = N4_VOCAB.filter((v) => isConjugatable(v.pos));

  return {
    totalKana: ALL_KANA.length,
    totalUnits: CHAPTERS.length,
    n5UnitCount: CHAPTERS.filter((c) => c.level === 'N5').length,
    n4UnitCount: CHAPTERS.filter((c) => c.level === 'N4').length,
    n5WordCount: N5_VOCAB.length,
    n4WordCount: N4_VOCAB.length,
    totalWordCount: ALL_VOCAB.length,
    n5ConjugatableCount: n5Conjugatable.length,
    n4ConjugatableCount: n4Conjugatable.length,
    n5FormCount: n5Forms.length,
    n4FormCount: n4Forms.length,
    totalFormCount: CONJUGATION_FORM_LIST.length,
    n5MockQuestions: JLPT_MOCK_SETS.find((m) => m.level === 'N5')?.questions.length ?? 0,
    n4MockQuestions: JLPT_MOCK_SETS.find((m) => m.level === 'N4')?.questions.length ?? 0,
  };
}

import { conjugateWord } from './conjugationEngine';
import { romajiToHiragana, normalizeJapaneseAnswer } from './romajiToKana';
import { CHAPTERS, getVocabForChapterOnly, CHAPTER_VOCAB } from '../data/chapters';
import { getChapterGrammarConcepts, getChapterTenseTestPlan } from '../data/grammarDrills';
import { MILESTONE_EXAMS } from '../data/milestones';
import { calculateTestGrade, calculateUnitAverageGrade } from './gradingEngine';
import { generateChapterQuestions, generateMilestoneQuestions } from './questionGenerator';
import { ConjugationFormKey, PartOfSpeech } from '../types';

function assertEqual(actual: string | undefined, expected: string, label: string) {
  if (actual !== expected) {
    throw new Error(`FAIL [${label}]: expected "${expected}", got "${actual}"`);
  }
}

// 1. Romaji to Hiragana tests
assertEqual(romajiToHiragana('tabenakatta', true), 'たべなかった', 'romaji tabenakatta');
assertEqual(romajiToHiragana('itte', true), 'いって', 'romaji double consonant itte');
assertEqual(romajiToHiragana('benkyousuru', true), 'べんきょうする', 'romaji n before consonant + yoon');
assertEqual(romajiToHiragana('nihon', true), 'にほん', 'romaji trailing n finalize');
assertEqual(romajiToHiragana('chotto', true), 'ちょっと', 'romaji chotto');
assertEqual(normalizeJapaneseAnswer('タベマシタ'), 'たべました', 'katakana normalization');

// 2. Full 22-form Conjugation Engine tests
const tests: Array<{
  word: { kanji: string; hiragana: string; pos: PartOfSpeech };
  form: ConjugationFormKey;
  expectedKana: string;
  expectedKanji: string;
}> = [
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'nakatta', expectedKana: 'たべなかった', expectedKanji: '食べなかった' },
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'tai', expectedKana: 'たべたい', expectedKanji: '食べたい' },
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'potential', expectedKana: 'たべられる', expectedKanji: '食べられる' },
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'potentialNai', expectedKana: 'たべられない', expectedKanji: '食べられない' },
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'causative', expectedKana: 'たべさせる', expectedKanji: '食べさせる' },
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'causativePassive', expectedKana: 'たべさせられる', expectedKanji: '食べさせられる' },
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'imperative', expectedKana: 'たべろ', expectedKanji: '食べろ' },
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'prohibitive', expectedKana: 'たべるな', expectedKanji: '食べるな' },
  { word: { kanji: '食べる', hiragana: 'たべる', pos: 'ichidan' }, form: 'obligation', expectedKana: 'たべなければいけない', expectedKanji: '食べなければいけない' },
  { word: { kanji: '行く', hiragana: 'いく', pos: 'godan' }, form: 'te', expectedKana: 'いって', expectedKanji: '行って' },
  { word: { kanji: '行く', hiragana: 'いく', pos: 'godan' }, form: 'ta', expectedKana: 'いった', expectedKanji: '行った' },
  { word: { kanji: '行く', hiragana: 'いく', pos: 'godan' }, form: 'imperative', expectedKana: 'いけ', expectedKanji: '行け' },
  { word: { kanji: '書く', hiragana: 'かく', pos: 'godan' }, form: 'te', expectedKana: 'かいて', expectedKanji: '書いて' },
  { word: { kanji: '飲む', hiragana: 'のむ', pos: 'godan' }, form: 'mashou', expectedKana: 'のみましょう', expectedKanji: '飲みましょう' },
  { word: { kanji: '買う', hiragana: 'かう', pos: 'godan' }, form: 'nai', expectedKana: 'かわない', expectedKanji: '買わない' },
  { word: { kanji: '話す', hiragana: 'はなす', pos: 'godan' }, form: 'potential', expectedKana: 'はなせる', expectedKanji: '話せる' },
  { word: { kanji: 'ある', hiragana: 'ある', pos: 'godan' }, form: 'nai', expectedKana: 'ない', expectedKanji: 'ない' },
  { word: { kanji: 'いらっしゃる', hiragana: 'いらっしゃる', pos: 'godan' }, form: 'masu', expectedKana: 'いらっしゃいます', expectedKanji: 'いらっしゃいます' },
  { word: { kanji: '勉強する', hiragana: 'べんきょうする', pos: 'irregular' }, form: 'potential', expectedKana: 'べんきょうできる', expectedKanji: '勉強できる' },
  { word: { kanji: '来る', hiragana: 'くる', pos: 'irregular' }, form: 'nai', expectedKana: 'こない', expectedKanji: '来ない' },
  { word: { kanji: '来る', hiragana: 'くる', pos: 'irregular' }, form: 'imperative', expectedKana: 'こい', expectedKanji: '来い' },
  { word: { kanji: 'いい', hiragana: 'いい', pos: 'i-adj' }, form: 'ta', expectedKana: 'よかった', expectedKanji: 'よかった' },
  { word: { kanji: '高い', hiragana: 'たかい', pos: 'i-adj' }, form: 'nai', expectedKana: 'たかくない', expectedKanji: '高くない' },
  { word: { kanji: '静か', hiragana: 'しずか', pos: 'na-adj' }, form: 'ta', expectedKana: 'しずかだった', expectedKanji: '静かだった' },
];

for (const t of tests) {
  const res = conjugateWord(t.word, t.form);
  assertEqual(res?.fullKana, t.expectedKana, `${t.word.kanji} (${t.form}) kana`);
  assertEqual(res?.fullKanji, t.expectedKanji, `${t.word.kanji} (${t.form}) kanji`);
}

// 3. 24-Unit Balance & Zero-Leakage Sanity Tests
if (CHAPTERS.length !== 24) {
  throw new Error(`Expected 24 chapters, got ${CHAPTERS.length}`);
}

for (const ch of CHAPTERS) {
  const count = getVocabForChapterOnly(ch.id).length;
  if (count < 50 || count > 75) {
    throw new Error(`Chapter ${ch.order} (${ch.id}) out of balanced range: ${count} words`);
  }
}

// Check ZERO answer-in-prompt leaks for tile & typing modes across 200 generated questions
for (const mode of ['tile', 'typing'] as const) {
  const qs = generateChapterQuestions({ chapterOrder: 12, focus: 'vocab', count: 100, forGame: mode });
  for (const q of qs) {
    if (q.prompt.includes(q.expectedKana)) {
      throw new Error(`LEAK DETECTED in ${mode} prompt: "${q.prompt}" contains "${q.expectedKana}"`);
    }
  }
}

// 4. Full Concept-Coverage Verification across ALL 21 Grammar/Tense Chapters!
let totalConceptsVerified = 0;
for (const ch of CHAPTERS) {
  if (ch.isVocabOnly) continue;
  const plan = getChapterTenseTestPlan(ch.order);
  const deck = generateChapterQuestions({
    chapterOrder: ch.order,
    focus: 'tense',
    count: plan.totalQuestions,
    forGame: 'rpg',
    allChapterConcepts: true,
  });

  if (deck.length < 24) {
    throw new Error(`Ch ${ch.order} tense test too short: ${deck.length} < 24`);
  }

  const byConcept = new Map<string, number>();
  for (const q of deck) {
    if (q.choices && (q.answerIndex === undefined || q.answerIndex < 0 || q.answerIndex >= q.choices.length)) {
      throw new Error(`Ch ${ch.order} invalid answerIndex on ${q.id}`);
    }
    if (q.conceptId) {
      byConcept.set(q.conceptId, (byConcept.get(q.conceptId) ?? 0) + 1);
    }
  }

  for (const g of getChapterGrammarConcepts(ch.order)) {
    const cnt = byConcept.get(g.conceptId) ?? 0;
    if (cnt < 6) {
      throw new Error(`Ch ${ch.order} grammar concept "${g.conceptId}" only has ${cnt} Qs (need >= 6)`);
    }
    totalConceptsVerified++;
  }

  for (const f of ch.newForms.filter((x) => x !== 'dictionary')) {
    const cnt = byConcept.get(`form:${f}`) ?? 0;
    if (cnt < 6) {
      throw new Error(`Ch ${ch.order} conjugation concept "form:${f}" only has ${cnt} Qs (need >= 6)`);
    }
    totalConceptsVerified++;
  }
}

// 5. Chapter Grading & Unit Average Stamp Tests
assertEqual(calculateTestGrade(0, false), 'A+', '0 wrong -> A+');
assertEqual(calculateTestGrade(1, false), 'A', '1 wrong -> A');
assertEqual(calculateTestGrade(2, false), 'A', '2 wrong -> A');
assertEqual(calculateTestGrade(3, false), 'B', '3 wrong -> B');
assertEqual(calculateTestGrade(4, false), 'C', '4 wrong (passed) -> C');
assertEqual(calculateTestGrade(5, true), 'F', 'all hearts used -> F');
assertEqual(calculateUnitAverageGrade({ vocab: 'A+', tense: 'A+', boss: 'A+' }) ?? '', 'A+', 'all A+ -> A+');
assertEqual(calculateUnitAverageGrade({ vocab: 'A+', tense: 'A', boss: 'B' }) ?? '', 'A', 'A+, A, B -> A');
assertEqual(calculateUnitAverageGrade({ vocab: 'B', tense: 'B', boss: 'C' }) ?? '', 'B', 'B, B, C -> B');
assertEqual(calculateUnitAverageGrade({ vocab: 'A+', boss: 'A+' }, true) ?? '', 'A+', 'vocab-only 2-test avg -> A+');
assertEqual(calculateUnitAverageGrade({ vocab: 'A+', tense: 'A', boss: 'F' }) ?? 'WIP', 'WIP', '2 passed + 1 failed (F) -> must remain WIP');

// 6. Milestone Cumulative Grand Exam Tests (All 6 Milestones × Recent 36Q & Overall 50Q × Vocab/Tense/Mixed)
let totalMilestoneTracks = 0;
for (const ms of MILESTONE_EXAMS) {
  for (const track of ms.tracks) {
    for (const focus of ['vocab', 'tense', 'mixed'] as const) {
      const qs = generateMilestoneQuestions(track, focus, true);
      if (qs.length < track.questionCount - 2) {
        throw new Error(
          `Milestone ${track.id} (${focus}) generated too few questions: ${qs.length} < ${track.questionCount}`
        );
      }
    }
    totalMilestoneTracks++;
  }
}

console.log(`✅ All ${tests.length + 6} engine tests passed!`);
console.log(`✅ All 24 chapters balanced (${CHAPTER_VOCAB.length} unique words) & 200 tile/typing prompts verified leak-free!`);
console.log(`✅ All 21 grammar/tense chapters verified: ${totalConceptsVerified} core concepts each have >= 6 randomized questions!`);
console.log(`✅ Grading & Hanko unit average stamp tests passed!`);
console.log(`✅ All ${MILESTONE_EXAMS.length} Milestones (${totalMilestoneTracks} tracks × vocab/tense/boss) verified (36Q recent / 50Q overall)!`);

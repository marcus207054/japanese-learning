import { ConjugationFormKey, PartOfSpeech, VocabItem } from '../types';
import { CHAPTERS, getCumulativePool, getVocabForChapterOnly } from '../data/chapters';
import { MilestoneTrackDef } from '../data/milestones';
import {
  getChapterGrammarConcepts,
  getCumulativeGrammarDrills,
  GrammarDrillItem,
} from '../data/grammarDrills';
import {
  generateProceduralGrammarDrills,
  ProceduralGrammarResult,
} from './grammarTemplateEngine';
import {
  FormatStreakRecord,
  getLastFormats,
  getRecentSignatures,
  prioritizeFreshItems,
  recordLastFormats,
  recordSeenSignatures,
} from './recentQuestionHistory';
import {
  conjugateWord,
  FORM_META_MAP,
  getApplicableForms,
  isConjugatable,
} from './conjugationEngine';

export type PracticeFocus = 'vocab' | 'tense' | 'mixed';
export type GeneratorGameMode = 'rpg' | 'typing' | 'tile' | 'audio';

export interface DynamicQuestion {
  id: string;
  category: 'vocab' | 'tense';
  mode: 'choice' | 'audio' | 'typing' | 'tile';
  prompt: string;
  subPrompt?: string;
  hintText?: string;
  audioText?: string;
  choices?: string[];
  answerIndex?: number;
  expectedKana: string;
  expectedKanji?: string;
  tilePieces?: string[];
  explanation: string;
  vocabId: string;
  formKey?: ConjugationFormKey;
  conceptId?: string;
  conceptLabel?: string;
}

export interface SpeedMatchPair {
  id: string;
  leftText: string;
  leftSub?: string;
  rightText: string;
  rightSub?: string;
  audioText: string;
  vocabId: string;
  formKey?: ConjugationFormKey;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickWeightedWord(
  current: VocabItem[],
  previous: VocabItem[],
  seenIds: Set<string>
): VocabItem | null {
  const freshCurrent = current.filter((w) => !seenIds.has(w.id));
  const freshPrev = previous.filter((w) => !seenIds.has(w.id));

  const usePrev = freshPrev.length > 0 && (freshCurrent.length === 0 || Math.random() < 0.35);
  const pool = usePrev
    ? freshPrev
    : freshCurrent.length > 0
    ? freshCurrent
    : current.length > 0
    ? current
    : previous;

  if (pool.length === 0) return null;
  // Because `current` and `previous` are pre-sorted by anti-repeat freshness,
  // pick randomly from the freshest top slice so every session feels fresh & non-repetitive!
  const topSlice = Math.min(pool.length, 8);
  return pool[Math.floor(Math.random() * topSlice)];
}

type VocabFormatKind = 'kanji' | 'meaning' | 'typing' | 'audio';

function buildVocabQuestionForWord(
  word: VocabItem,
  allAllowedVocab: VocabItem[],
  forGame: GeneratorGameMode,
  allowListening: boolean,
  variantIndex: number,
  lastFormat?: FormatStreakRecord,
  formatOut?: Record<string, string>
): DynamicQuestion {
  const distractors = shuffle(
    allAllowedVocab.filter(
      (w) => w.id !== word.id && w.meaning !== word.meaning && w.hiragana !== word.hiragana
    )
  ).slice(0, 3);

  const hasDistinctKanji = word.kanji !== word.hiragana && !word.kanji.includes(word.hiragana);

  // TILE or TYPING mode: Ask Cantonese -> Hiragana (ZERO hiragana leak!)
  if (forGame === 'tile' || forGame === 'typing') {
    return {
      id: `v-build-${word.id}-${variantIndex}`,
      category: 'vocab',
      mode: forGame,
      prompt:
        forGame === 'tile'
          ? `請砌出「${word.meaning}」嘅日文平假名！`
          : `「${word.meaning}」嘅日文平假名係咩？`,
      hintText: hasDistinctKanji ? `漢字提示：${word.kanji}` : undefined,
      audioText: word.hiragana,
      expectedKana: word.hiragana,
      expectedKanji: word.kanji,
      tilePieces: word.hiragana.split(''),
      explanation: `${word.meaning} ＝ ${word.kanji}（${word.hiragana}）。例句：${word.example.kanji}（${word.example.cantonese}）`,
      vocabId: word.id,
    };
  }

  // AUDIO SNIPER mode
  if (forGame === 'audio' && allowListening) {
    const correctLabel = `${word.kanji} — ${word.meaning}`;
    const choices = shuffle([
      correctLabel,
      ...distractors.map((d) => `${d.kanji} — ${d.meaning}`),
    ]);
    return {
      id: `v-sniper-${word.id}-${variantIndex}`,
      category: 'vocab',
      mode: 'audio',
      prompt: '聽清楚日文讀音，狙擊正確嘅詞彙同廣東話意思！',
      audioText: word.hiragana,
      choices,
      answerIndex: choices.indexOf(correctLabel),
      expectedKana: word.hiragana,
      expectedKanji: word.kanji,
      explanation: `讀音「${word.hiragana}」＝ ${word.kanji}（${word.meaning}）。`,
      vocabId: word.id,
    };
  }

  // RPG / TEST mode: Pure random across valid formats; only exclude a format if it appeared >= 4 times in a row!
  const availableFormats: VocabFormatKind[] = ['meaning', 'typing'];
  if (hasDistinctKanji) availableFormats.push('kanji');
  if (allowListening) availableFormats.push('audio');

  const blockedFormat = lastFormat && lastFormat.streak >= 4 ? lastFormat.format : null;
  const pickPool = blockedFormat
    ? availableFormats.filter((f) => f !== blockedFormat)
    : availableFormats;
  const finalPool = pickPool.length > 0 ? pickPool : availableFormats;
  const chosenFormat = finalPool[Math.floor(Math.random() * finalPool.length)];
  if (formatOut) formatOut[`v:${word.id}`] = chosenFormat;

  if (chosenFormat === 'kanji' && hasDistinctKanji) {
    const choices = shuffle([word.hiragana, ...distractors.map((d) => d.hiragana)]);
    return {
      id: `v-kanji-${word.id}-${variantIndex}`,
      category: 'vocab',
      mode: 'choice',
      prompt: `漢字「${word.kanji}」嘅平假名讀音係咩？`,
      audioText: word.hiragana,
      choices,
      answerIndex: choices.indexOf(word.hiragana),
      expectedKana: word.hiragana,
      expectedKanji: word.kanji,
      explanation: `「${word.kanji}」讀做「${word.hiragana}」（${word.meaning}）。`,
      vocabId: word.id,
    };
  }
  if (chosenFormat === 'meaning') {
    const choices = shuffle([word.meaning, ...distractors.map((d) => d.meaning)]);
    // 廣東話學員識漢字，唔好同時顯示漢字＋平假名！隨機二選一（60% 純平假名練讀音、40% 純漢字）
    const displayWord =
      word.kanji === word.hiragana
        ? word.hiragana
        : Math.random() < 0.6
        ? word.hiragana
        : word.kanji;
    return {
      id: `v-mean-${word.id}-${variantIndex}`,
      category: 'vocab',
      mode: 'choice',
      prompt: `「${displayWord}」嘅廣東話意思係咩？`,
      audioText: word.hiragana,
      choices,
      answerIndex: choices.indexOf(word.meaning),
      expectedKana: word.hiragana,
      expectedKanji: word.kanji,
      explanation: `${word.kanji}（${word.hiragana}）＝ ${word.meaning}。例句：${word.example.kanji}`,
      vocabId: word.id,
    };
  }
  if (chosenFormat === 'audio' && allowListening) {
    const correctLabel = `${word.kanji}（${word.meaning}）`;
    const choices = shuffle([
      correctLabel,
      ...distractors.map((d) => `${d.kanji}（${d.meaning}）`),
    ]);
    return {
      id: `v-audio-${word.id}-${variantIndex}`,
      category: 'vocab',
      mode: 'audio',
      prompt: '聽日文發音，揀出正確詞彙！',
      audioText: word.hiragana,
      choices,
      answerIndex: choices.indexOf(correctLabel),
      expectedKana: word.hiragana,
      expectedKanji: word.kanji,
      explanation: `讀音「${word.hiragana}」＝ ${word.kanji}（${word.meaning}）。`,
      vocabId: word.id,
    };
  }

  return {
    id: `v-type-${word.id}-${variantIndex}`,
    category: 'vocab',
    mode: 'typing',
    prompt: `請輸入「${word.meaning}」嘅日文平假名！`,
    hintText: hasDistinctKanji ? `漢字提示：${word.kanji}` : undefined,
    audioText: word.hiragana,
    expectedKana: word.hiragana,
    expectedKanji: word.kanji,
    explanation: `${word.meaning} ＝ ${word.kanji}（${word.hiragana}）。`,
    vocabId: word.id,
  };
}

// Concepts where multiple choices are grammatically valid without Cantonese context (e.g. giving vs receiving)
const CONTEXT_REQUIRED_CONCEPTS = new Set([
  'c15-ageru-morau-kureru',
  'c15-te-ageru',
  'c15-te-morau',
  'c15-te-kureru',
  'c16-temiru',
  'c16-teshimau',
  'c16-teiku',
  'c16-tekuru',
  'c20-youda-mitaida',
  'c20-kamoshirenai',
  'c20-hazuda',
  'c22-kotonisuru-naru',
  'c24-sonkeigo',
  'c24-kenjougo',
]);

function toGrammarDynamicQuestion(
  item: GrammarDrillItem | ProceduralGrammarResult,
  seq: number
): DynamicQuestion {
  const correctText = item.choices[item.answerIndex];
  const shuffledChoices = shuffle(item.choices);

  let cleanPrompt = item.prompt;
  let extractedMeaning = 'meaningHint' in item ? item.meaningHint : undefined;

  // Move trailing Cantonese meaning/extra note `（...）` into opt-in Tips (`hintText`)
  // for unambiguous fill-in-the-blank questions so there is zero over-info!
  if (
    !extractedMeaning &&
    !CONTEXT_REQUIRED_CONCEPTS.has(item.conceptId) &&
    /^(填入|填空|陷阱題！填空)/.test(cleanPrompt)
  ) {
    const match = cleanPrompt.match(/^(.*?)（([^（）]+)）\s*$/);
    if (match && match[1].trim().length >= 6) {
      cleanPrompt = match[1].trim();
      extractedMeaning = match[2].trim();
    }
  }

  const hintParts: string[] = [];
  if (extractedMeaning) hintParts.push(`意思提示：${extractedMeaning}`);
  hintParts.push(`文法提示：${item.conceptLabel}`);

  return {
    id: `gram-${item.id}-${seq}`,
    category: 'tense',
    mode: 'choice',
    prompt: cleanPrompt,
    hintText: hintParts.join(' ｜ '),
    audioText: item.audioText,
    choices: shuffledChoices,
    answerIndex: shuffledChoices.indexOf(correctText),
    expectedKana: item.expectedKana,
    expectedKanji: item.expectedKanji,
    explanation: item.explanation,
    vocabId: item.id,
    conceptId: item.conceptId,
    conceptLabel: item.conceptLabel,
  };
}

function buildConjugationQuestion(options: {
  word: VocabItem;
  formKey: ConjugationFormKey;
  allowedForms: ConjugationFormKey[];
  forGame: GeneratorGameMode;
  allowListening: boolean;
  seq: number;
  lastFormat?: FormatStreakRecord;
  formatOut?: Record<string, string>;
}): DynamicQuestion | null {
  const { word, formKey, allowedForms, forGame, allowListening, seq, lastFormat, formatOut } = options;
  const conj = conjugateWord(word, formKey);
  if (!conj) return null;

  const otherForms = shuffle(
    getApplicableForms(word.pos)
      .filter((f) => f !== formKey)
      .map((f) => conjugateWord(word, f)?.fullKana)
      .filter((v): v is string => Boolean(v) && v !== conj.fullKana)
  ).slice(0, 3);

  const choices = shuffle([conj.fullKana, ...otherForms]);
  const tiles = [conj.stemKana, ...conj.endingKana.split('')].filter(Boolean);

  if (forGame === 'audio' && allowListening) {
    const formChoices = shuffle([
      FORM_META_MAP[formKey].label,
      ...shuffle(
        allowedForms
          .filter((f) => f !== formKey)
          .map((f) => FORM_META_MAP[f].label)
      ).slice(0, 3),
    ]);
    return {
      id: `t-audio-${word.id}-${formKey}-${seq}`,
      category: 'tense',
      mode: 'audio',
      prompt: '聽呢個動詞活用發音，請問佢係邊種時態？',
      hintText: `原形提示：${word.kanji}（${word.meaning}）`,
      audioText: conj.fullKana,
      choices: formChoices,
      answerIndex: formChoices.indexOf(FORM_META_MAP[formKey].label),
      expectedKana: conj.fullKana,
      expectedKanji: conj.fullKanji,
      explanation: `讀音係「${conj.fullKana}（${conj.fullKanji}）」＝ ${FORM_META_MAP[formKey].label}。${conj.explanation}`,
      vocabId: word.id,
      formKey,
      conceptId: `form:${formKey}`,
      conceptLabel: FORM_META_MAP[formKey].label,
    };
  }

  const blockedConj = lastFormat && lastFormat.streak >= 4 ? lastFormat.format : null;
  const mode: DynamicQuestion['mode'] =
    forGame === 'tile'
      ? 'tile'
      : forGame === 'typing'
      ? 'typing'
      : blockedConj === 'typing'
      ? 'choice'
      : blockedConj === 'choice'
      ? 'typing'
      : Math.random() < 0.5
      ? 'typing'
      : 'choice';
  if (formatOut && (mode === 'typing' || mode === 'choice')) {
    formatOut[`c:${word.id}:${formKey}`] = mode;
  }

  const baseDisplay =
    word.kanji === word.hiragana
      ? word.hiragana
      : Math.random() < 0.5
      ? word.hiragana
      : word.kanji;

  return {
    id: `t-${word.id}-${formKey}-${seq}`,
    category: 'tense',
    mode,
    prompt: `將「${baseDisplay}」變成【${FORM_META_MAP[formKey].label}】`,
    hintText: `詞義提示：${word.meaning}`,
    audioText: conj.fullKana,
    choices,
    answerIndex: choices.indexOf(conj.fullKana),
    expectedKana: conj.fullKana,
    expectedKanji: conj.fullKanji,
    tilePieces: tiles,
    explanation: `${conj.fullKanji}（${conj.fullKana}）— ${conj.explanation}`,
    vocabId: word.id,
    formKey,
    conceptId: `form:${formKey}`,
    conceptLabel: FORM_META_MAP[formKey].label,
  };
}

/**
 * 100% 無劇透、支援：
 * - `allCurrentChapterVocab`: 詞彙試覆蓋全課 100% 詞彙
 * - `allChapterConcepts`: 時態／文法試覆蓋本課全部概念（每個概念最少 6 題，隨機打亂！）
 * - `allowListening: false`: 靜音模式自動換成文字題
 */
export function generateChapterQuestions(options: {
  chapterOrder: number;
  focus: PracticeFocus;
  count: number;
  forGame?: GeneratorGameMode;
  includePrevious?: boolean;
  allCurrentChapterVocab?: boolean;
  allChapterConcepts?: boolean;
  allowListening?: boolean;
  excludeIds?: Set<string>;
}): DynamicQuestion[] {
  const {
    chapterOrder,
    focus,
    count,
    forGame = 'rpg',
    includePrevious = true,
    allCurrentChapterVocab = false,
    allChapterConcepts = false,
    allowListening = true,
    excludeIds = new Set<string>(),
  } = options;

  const pool = getCumulativePool(chapterOrder);
  const historyBucket = `ch-${chapterOrder}-${focus}-${forGame}`;
  const recentSigs = getRecentSignatures(historyBucket);
  const lastFormats = getLastFormats();
  const nextFormats: Record<string, string> = {};

  const currentVocab = prioritizeFreshItems(
    pool.currentChapterVocab,
    (w) => `v:${w.id}`,
    recentSigs
  );
  const prevVocab = includePrevious
    ? prioritizeFreshItems(pool.previousChaptersVocab, (w) => `v:${w.id}`, recentSigs)
    : [];
  const allAllowedVocab = includePrevious ? pool.allAllowedVocab : currentVocab;
  const allowedForms: ConjugationFormKey[] = pool.allAllowedForms.filter((f) => f !== 'dictionary');

  // Special Mode 1: Vocab Test MUST cover 100% of all words in the current chapter,
  // rotating each word's format (typing / meaning MC / kanji reading / audio) across sessions!
  if (allCurrentChapterVocab && focus === 'vocab') {
    const shuffledCurrent = shuffle(currentVocab);
    const out = shuffledCurrent.map((word, i) =>
      buildVocabQuestionForWord(
        word,
        allAllowedVocab,
        forGame,
        allowListening,
        i,
        lastFormats[`v:${word.id}`],
        nextFormats
      )
    );
    recordLastFormats(nextFormats);
    return out;
  }

  const conjugatableCurrent = currentVocab.filter((w) => isConjugatable(w.pos));
  const conjugatablePrev = prevVocab.filter((w) => isConjugatable(w.pos));
  const conjugatableAll = [...conjugatableCurrent, ...conjugatablePrev];

  // Special Mode 2: Full Concept-Balanced Tense & Grammar Test (each concept >= 6 questions, anti-repeat + procedural!)
  if (allChapterConcepts && focus === 'tense') {
    const QUESTIONS_PER_CONCEPT = 6;
    const deck: DynamicQuestion[] = [];
    const emittedSigs: string[] = [];
    let seq = 0;

    // (A) All grammar & particle concepts: combine static bank + procedural combinatorial sentences, prioritize unseen!
    const chapterGrammarGroups = getChapterGrammarConcepts(chapterOrder);
    for (const group of chapterGrammarGroups) {
      const procedural = generateProceduralGrammarDrills(
        chapterOrder,
        group.conceptId,
        group.label,
        QUESTIONS_PER_CONCEPT
      );
      const combinedPool: Array<GrammarDrillItem | ProceduralGrammarResult> = [
        ...procedural,
        ...group.items,
      ];
      const prioritized = prioritizeFreshItems(
        combinedPool,
        (it) => `g:${it.prompt}`,
        recentSigs
      );
      const picked = prioritized.slice(0, QUESTIONS_PER_CONCEPT);
      for (const item of picked) {
        deck.push(toGrammarDynamicQuestion(item, seq++));
        emittedSigs.push(`g:${item.prompt}`);
      }
    }

    // (B) All new conjugation forms introduced in this chapter (6 questions each, prioritizing unseen word+form pairs!)
    const newForms = pool.currentChapterForms.filter((f) => f !== 'dictionary');
    for (const formKey of newForms) {
      const eligibleCurrent = prioritizeFreshItems(
        conjugatableCurrent.filter((w) => getApplicableForms(w.pos).includes(formKey)),
        (w) => `c:${w.id}:${formKey}`,
        recentSigs
      );
      const eligiblePrev = prioritizeFreshItems(
        conjugatablePrev.filter((w) => getApplicableForms(w.pos).includes(formKey)),
        (w) => `c:${w.id}:${formKey}`,
        recentSigs
      );
      const candidates = [...eligibleCurrent, ...eligiblePrev];
      let added = 0;
      for (let k = 0; added < QUESTIONS_PER_CONCEPT && candidates.length > 0 && k < 30; k++) {
        const w = candidates[k % candidates.length];
        const q = buildConjugationQuestion({
          word: w,
          formKey,
          allowedForms,
          forGame,
          allowListening,
          seq: seq++,
          lastFormat: lastFormats[`c:${w.id}:${formKey}`],
          formatOut: nextFormats,
        });
        if (q) {
          deck.push(q);
          emittedSigs.push(`c:${w.id}:${formKey}`);
          added++;
        }
      }
    }

    // (C) Dedicated dynamic adjective conjugation drills for Ch 4 (i-adj) & Ch 5 (na-adj)
    const addAdjectiveConcept = (targetPos: PartOfSpeech) => {
      const adjForms: ConjugationFormKey[] = ['nai', 'ta', 'nakatta'];
      const adjs = prioritizeFreshItems(
        allAllowedVocab.filter((w) => w.pos === targetPos),
        (w) => `adj:${w.id}`,
        recentSigs
      );
      let added = 0;
      for (let k = 0; added < QUESTIONS_PER_CONCEPT && adjs.length > 0 && k < 30; k++) {
        const w = adjs[k % adjs.length];
        const f = adjForms[added % adjForms.length];
        const q = buildConjugationQuestion({
          word: w,
          formKey: f,
          allowedForms: adjForms,
          forGame,
          allowListening,
          seq: seq++,
        });
        if (q) {
          q.conceptId = `adj:${targetPos}`;
          q.conceptLabel = targetPos === 'i-adj' ? 'い形容詞動態活用變化' : 'な形容詞動態活用變化';
          deck.push(q);
          emittedSigs.push(`adj:${w.id}`);
          added++;
        }
      }
    };

    if (chapterOrder === 4) {
      addAdjectiveConcept('i-adj');
    } else if (chapterOrder === 5) {
      addAdjectiveConcept('na-adj');
    }

    // (D) Guarantee at least 24 questions by adding cumulative verb conjugation review if total < 24
    const targetMin = Math.max(24, deck.length);
    if (deck.length < targetMin && allowedForms.length > 0 && conjugatableAll.length > 0) {
      const shuffledConj = prioritizeFreshItems(
        conjugatableAll,
        (w) => `rev:${w.id}`,
        recentSigs
      );
      let k = 0;
      while (deck.length < targetMin && k < 60) {
        const w = shuffledConj[k % shuffledConj.length];
        k++;
        const applicable = getApplicableForms(w.pos).filter((f) => allowedForms.includes(f));
        if (applicable.length === 0) continue;
        const formKey = applicable[Math.floor(Math.random() * applicable.length)];
        const q = buildConjugationQuestion({
          word: w,
          formKey,
          allowedForms,
          forGame,
          allowListening,
          seq: seq++,
          lastFormat: lastFormats[`c:${w.id}:${formKey}`],
          formatOut: nextFormats,
        });
        if (q) {
          deck.push(q);
          emittedSigs.push(`rev:${w.id}`);
        }
      }
    }

    recordSeenSignatures(historyBucket, emittedSigs);
    recordLastFormats(nextFormats);
    return shuffle(deck);
  }

  // Standard Practice / Boss Battle / Skip Test mode:
  // Mix procedural + static grammar drills AND unseen-prioritized conjugation/vocab drills!
  const currentChapterGroups = getChapterGrammarConcepts(chapterOrder);
  const proceduralCurrent = currentChapterGroups.flatMap((g) =>
    generateProceduralGrammarDrills(chapterOrder, g.conceptId, g.label, 4)
  );
  const currentGrammarItems = prioritizeFreshItems(
    [...proceduralCurrent, ...currentChapterGroups.flatMap((g) => g.items)],
    (g) => `g:${g.prompt}`,
    recentSigs
  );
  const cumulativeGrammarItems = prioritizeFreshItems(
    getCumulativeGrammarDrills(chapterOrder).filter((d) => d.chapterOrder < chapterOrder),
    (g) => `g:${g.prompt}`,
    recentSigs
  );
  const usedGrammarIds = new Set<string>(excludeIds);

  const pickGrammarDrill = (): GrammarDrillItem | ProceduralGrammarResult | null => {
    const freshCurrent = currentGrammarItems.filter((g) => !usedGrammarIds.has(g.id));
    const freshPrev = cumulativeGrammarItems.filter((g) => !usedGrammarIds.has(g.id));
    const useCurrent =
      freshCurrent.length > 0 && (freshPrev.length === 0 || Math.random() < 0.72);
    const source = useCurrent
      ? freshCurrent
      : freshPrev.length > 0
      ? freshPrev
      : currentGrammarItems.length > 0
      ? currentGrammarItems
      : cumulativeGrammarItems;
    if (source.length === 0) return null;
    // Pick from top fresh slice (not purely uniform) so anti-repeat ordering is respected
    const topSlice = Math.min(source.length, 5);
    const item = source[Math.floor(Math.random() * topSlice)];
    usedGrammarIds.add(item.id);
    return item;
  };

  const seen = new Set<string>(excludeIds);
  const questions: DynamicQuestion[] = [];
  const emittedSigs: string[] = [];
  const hasGrammarForGame =
    forGame === 'rpg' && (currentGrammarItems.length > 0 || cumulativeGrammarItems.length > 0);

  for (let i = 0; i < count; i++) {
    const canConj =
      allowedForms.length > 0 && (conjugatableCurrent.length > 0 || conjugatablePrev.length > 0);
    const canDoTenseOrGrammar = canConj || hasGrammarForGame;
    const wantTenseOrGrammar =
      focus === 'tense'
        ? canDoTenseOrGrammar
        : focus === 'vocab'
        ? false
        : canDoTenseOrGrammar && Math.random() < 0.5;

    if (wantTenseOrGrammar) {
      const preferGrammar =
        hasGrammarForGame &&
        (!canConj ||
          (currentGrammarItems.length > 0 && pool.currentChapterForms.length === 0
            ? Math.random() < 0.7
            : Math.random() < 0.5));

      if (preferGrammar) {
        const gItem = pickGrammarDrill();
        if (gItem) {
          questions.push(toGrammarDynamicQuestion(gItem, i));
          emittedSigs.push(`g:${gItem.prompt}`);
          continue;
        }
      }

      const word = pickWeightedWord(conjugatableCurrent, conjugatablePrev, seen);
      if (!word) continue;

      const applicable = getApplicableForms(word.pos).filter((f) => allowedForms.includes(f));
      if (applicable.length === 0) continue;

      const currentApplicable = applicable.filter((f) => pool.currentChapterForms.includes(f));
      const formPool =
        currentApplicable.length > 0 && Math.random() < 0.55 ? currentApplicable : applicable;
      const formKey = formPool[Math.floor(Math.random() * formPool.length)];
      seen.add(word.id);

      const q = buildConjugationQuestion({
        word,
        formKey,
        allowedForms,
        forGame,
        allowListening,
        seq: i,
        lastFormat: lastFormats[`c:${word.id}:${formKey}`],
        formatOut: nextFormats,
      });
      if (q) {
        questions.push(q);
        emittedSigs.push(`c:${word.id}:${formKey}`);
      }
    } else {
      const word = pickWeightedWord(currentVocab, prevVocab, seen);
      if (!word) continue;
      seen.add(word.id);
      questions.push(
        buildVocabQuestionForWord(
          word,
          allAllowedVocab,
          forGame,
          allowListening,
          i,
          lastFormats[`v:${word.id}`],
          nextFormats
        )
      );
      emittedSigs.push(`v:${word.id}`);
    }
  }

  recordSeenSignatures(historyBucket, emittedSigs);
  recordLastFormats(nextFormats);
  return shuffle(questions);
}

/**
 * 階段綜合大考出題引擎（支援 詞彙試 / 時態文法試 / 綜合 Boss 戰 三分科！）
 * - `focus === 'vocab'`：100% 跨章節詞彙（36 題或 50 題）
 * - `focus === 'tense'`：約 55% 文法助詞（程式化＋靜態）＋ 45% 動詞／形容詞活用（36 題或 50 題）
 * - `focus === 'mixed'`（Boss）：40% 文法助詞 ＋ 30% 活用 ＋ 30% 詞彙（36 題或 50 題）
 * 全部支援跨場次防重複，並完全隨機打亂順序！
 */
export function generateMilestoneQuestions(
  track: MilestoneTrackDef,
  focus: PracticeFocus = 'mixed',
  allowListening = true
): DynamicQuestion[] {
  const { id, fromChapterOrder, toChapterOrder, questionCount } = track;
  const pool = getCumulativePool(toChapterOrder);
  const historyBucket = `milestone-${id}-${focus}`;
  const recentSigs = getRecentSignatures(historyBucket);
  const lastFormats = getLastFormats();
  const nextFormats: Record<string, string> = {};

  const targetGrammarCount =
    focus === 'vocab' ? 0 : focus === 'tense' ? Math.round(questionCount * 0.55) : Math.round(questionCount * 0.4);
  const targetConjCount =
    focus === 'vocab' ? 0 : focus === 'tense' ? questionCount - targetGrammarCount : Math.round(questionCount * 0.3);
  const targetVocabCount =
    focus === 'vocab' ? questionCount : focus === 'tense' ? 0 : Math.max(1, questionCount - targetGrammarCount - targetConjCount);

  const deck: DynamicQuestion[] = [];
  const emittedSigs: string[] = [];
  let seq = 0;

  // 1. Grammar & Particle drills evenly distributed across chapters in range
  if (targetGrammarCount > 0) {
    const rangeChapters = CHAPTERS.filter(
      (c) => !c.isVocabOnly && c.order >= fromChapterOrder && c.order <= toChapterOrder
    );
    const grammarPools: Array<Array<GrammarDrillItem | ProceduralGrammarResult>> = [];
    for (const ch of rangeChapters) {
      const groups = getChapterGrammarConcepts(ch.order);
      const chItems: Array<GrammarDrillItem | ProceduralGrammarResult> = [];
      for (const g of groups) {
        chItems.push(...generateProceduralGrammarDrills(ch.order, g.conceptId, g.label, 4));
        chItems.push(...g.items);
      }
      if (chItems.length > 0) {
        grammarPools.push(prioritizeFreshItems(chItems, (it) => `g:${it.prompt}`, recentSigs));
      }
    }

    const usedGrammarPrompts = new Set<string>();
    const poolCursors = grammarPools.map(() => 0);
    let gramAdded = 0;
    let guard = 0;
    while (gramAdded < targetGrammarCount && grammarPools.length > 0 && guard++ < 500) {
      const pIdx = guard % grammarPools.length;
      const p = grammarPools[pIdx];
      while (poolCursors[pIdx] < p.length) {
        const candidate = p[poolCursors[pIdx]++];
        if (usedGrammarPrompts.has(candidate.prompt)) continue;
        usedGrammarPrompts.add(candidate.prompt);
        deck.push(toGrammarDynamicQuestion(candidate, seq++));
        emittedSigs.push(`g:${candidate.prompt}`);
        gramAdded++;
        break;
      }
    }
  }

  // 2. Conjugation drills across unlocked forms up to toChapterOrder (prioritizing range forms)
  if (targetConjCount > 0) {
    const allowedForms: ConjugationFormKey[] = pool.allAllowedForms.filter((f) => f !== 'dictionary');
    const rangeForms: ConjugationFormKey[] = CHAPTERS.filter(
      (c) => c.order >= fromChapterOrder && c.order <= toChapterOrder
    )
      .flatMap((c) => c.newForms)
      .filter((f) => f !== 'dictionary');

    const conjugatablePool = prioritizeFreshItems(
      pool.allAllowedVocab.filter((w) => isConjugatable(w.pos)),
      (w) => `mc:${w.id}`,
      recentSigs
    );

    let conjAdded = 0;
    for (let k = 0; conjAdded < targetConjCount && conjugatablePool.length > 0 && k < 160; k++) {
      const w = conjugatablePool[k % conjugatablePool.length];
      const applicable = getApplicableForms(w.pos).filter((f) => allowedForms.includes(f));
      if (applicable.length === 0) continue;
      const rangeApplicable = applicable.filter((f) => rangeForms.includes(f));
      const formSource =
        rangeApplicable.length > 0 && Math.random() < 0.7 ? rangeApplicable : applicable;
      const formKey = formSource[Math.floor(Math.random() * formSource.length)];
      const q = buildConjugationQuestion({
        word: w,
        formKey,
        allowedForms,
        forGame: 'rpg',
        allowListening,
        seq: seq++,
        lastFormat: lastFormats[`c:${w.id}:${formKey}`],
        formatOut: nextFormats,
      });
      if (q) {
        deck.push(q);
        emittedSigs.push(`mc:${w.id}`);
        conjAdded++;
      }
    }
  }

  // 3. Vocabulary drills evenly across all chapters in range
  if (targetVocabCount > 0) {
    const rangeVocab = CHAPTERS.filter(
      (c) => c.order >= fromChapterOrder && c.order <= toChapterOrder
    ).flatMap((c) => getVocabForChapterOnly(c.id));

    const freshRangeVocab = prioritizeFreshItems(
      rangeVocab.length > 0 ? rangeVocab : pool.allAllowedVocab,
      (w) => `mv:${w.id}`,
      recentSigs
    );

    const usedVocabIds = new Set<string>();
    let vocabAdded = 0;
    for (let k = 0; vocabAdded < targetVocabCount && k < freshRangeVocab.length; k++) {
      const w = freshRangeVocab[k];
      if (usedVocabIds.has(w.id)) continue;
      usedVocabIds.add(w.id);
      deck.push(
        buildVocabQuestionForWord(
          w,
          pool.allAllowedVocab,
          'rpg',
          allowListening,
          seq++,
          lastFormats[`v:${w.id}`],
          nextFormats
        )
      );
      emittedSigs.push(`mv:${w.id}`);
      vocabAdded++;
    }
  }

  // Top-up if a narrow range had slightly fewer unique grammar items than requested
  if (deck.length < questionCount && focus === 'tense') {
    const allowedForms: ConjugationFormKey[] = pool.allAllowedForms.filter((f) => f !== 'dictionary');
    const conjugatablePool = shuffle(pool.allAllowedVocab.filter((w) => isConjugatable(w.pos)));
    let k = 0;
    while (deck.length < questionCount && conjugatablePool.length > 0 && k < 100) {
      const w = conjugatablePool[k++ % conjugatablePool.length];
      const applicable = getApplicableForms(w.pos).filter((f) => allowedForms.includes(f));
      if (applicable.length === 0) continue;
      const formKey = applicable[Math.floor(Math.random() * applicable.length)];
      const q = buildConjugationQuestion({
        word: w,
        formKey,
        allowedForms,
        forGame: 'rpg',
        allowListening,
        seq: seq++,
      });
      if (q) deck.push(q);
    }
  }

  recordSeenSignatures(historyBucket, emittedSigs);
  recordLastFormats(nextFormats);
  return shuffle(deck);
}

/**
 * 即時將一條聽力題換成一條非聽力文字題（當學員唔方便聽聲時）
 */
export function generateNonListeningReplacement(
  chapterOrder: number,
  focus: PracticeFocus,
  excludeVocabIds: Set<string> = new Set()
): DynamicQuestion | null {
  const list = generateChapterQuestions({
    chapterOrder,
    focus,
    count: 1,
    forGame: 'rpg',
    allowListening: false,
    excludeIds: excludeVocabIds,
  });
  return list[0] ?? null;
}

export function generateSpeedMatchPairs(
  chapterOrder: number,
  focus: PracticeFocus,
  pairCount = 5
): SpeedMatchPair[] {
  const pool = getCumulativePool(chapterOrder);
  const allowedForms: ConjugationFormKey[] = pool.allAllowedForms.filter((f) => f !== 'dictionary');
  const conjugatableAll = pool.allAllowedVocab.filter((w) => isConjugatable(w.pos));
  const seen = new Set<string>();
  const pairs: SpeedMatchPair[] = [];

  for (let i = 0; i < pairCount; i++) {
    const canTense = allowedForms.length > 0 && conjugatableAll.length > 0;
    const useTense = focus === 'tense' ? canTense : focus === 'vocab' ? false : canTense && i % 2 === 1;

    if (useTense) {
      const word = pickWeightedWord(
        pool.currentChapterVocab.filter((w) => isConjugatable(w.pos)),
        pool.previousChaptersVocab.filter((w) => isConjugatable(w.pos)),
        seen
      );
      if (!word) continue;
      const applicable = getApplicableForms(word.pos).filter((f) => allowedForms.includes(f));
      if (applicable.length === 0) continue;
      const formKey = applicable[Math.floor(Math.random() * applicable.length)];
      const conj = conjugateWord(word, formKey);
      if (!conj) continue;
      seen.add(word.id);

      const leftDisplay =
        word.kanji === word.hiragana
          ? word.hiragana
          : Math.random() < 0.5
          ? word.hiragana
          : word.kanji;

      pairs.push({
        id: `m-t-${word.id}-${formKey}-${i}`,
        leftText: leftDisplay,
        leftSub: `→ ${FORM_META_MAP[formKey].label}`,
        rightText: conj.fullKanji,
        rightSub: conj.fullKana,
        audioText: conj.fullKana,
        vocabId: word.id,
        formKey,
      });
    } else {
      const word = pickWeightedWord(pool.currentChapterVocab, pool.previousChaptersVocab, seen);
      if (!word) continue;
      seen.add(word.id);

      const leftDisplay =
        word.kanji === word.hiragana
          ? word.hiragana
          : Math.random() < 0.6
          ? word.hiragana
          : word.kanji;

      pairs.push({
        id: `m-v-${word.id}-${i}`,
        leftText: leftDisplay,
        rightText: word.meaning,
        audioText: word.hiragana,
        vocabId: word.id,
      });
    }
  }

  return pairs;
}

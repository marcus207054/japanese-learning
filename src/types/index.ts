export type JLPTLevel = 'N5' | 'N4';
export type TestGrade = 'A+' | 'A' | 'B' | 'C' | 'F';

export type PartOfSpeech =
  | 'godan'      // 五段動詞 (う動詞 / 第一類)
  | 'ichidan'    // 一段動詞 (る動詞 / 第二類)
  | 'irregular'  // 不規則動詞 (する・来る / 第三類)
  | 'i-adj'      // い形容詞
  | 'na-adj'     // な形容詞
  | 'noun'       // 名詞
  | 'adverb'     // 副詞
  | 'particle'   // 助詞
  | 'expression';// 表達/慣用語

export type ConjugationFormKey =
  // N5 Core Forms (10)
  | 'dictionary'
  | 'masu'
  | 'masen'
  | 'mashita'
  | 'masendeshita'
  | 'nai'
  | 'ta'
  | 'nakatta'
  | 'te'
  | 'tai'
  // N4 Advanced Forms (12)
  | 'potential'
  | 'potentialNai'
  | 'volitional'
  | 'mashou'
  | 'conditionalBa'
  | 'conditionalTara'
  | 'passive'
  | 'causative'
  | 'causativePassive'
  | 'imperative'
  | 'prohibitive'
  | 'obligation';

export interface ConjugatedForm {
  key: ConjugationFormKey;
  label: string;
  jpLabel: string;
  level: JLPTLevel;
  stemKana: string;
  endingKana: string;
  fullKana: string;
  stemKanji: string;
  endingKanji: string;
  fullKanji: string;
  romajiHint: string;
  explanation: string;
}

export interface ExampleSentence {
  kanji: string;
  hiragana: string;
  cantonese: string;
  notes?: string;
}

export interface VocabItem {
  id: string;
  unitId: string;
  level: JLPTLevel;
  kanji: string;        // 漢字寫法（純假名詞則同 hiragana）
  hiragana: string;     // 完整平假名讀音（必填）
  meaning: string;      // 廣東話解釋
  pos: PartOfSpeech;
  category?: string;
  example: ExampleSentence;
  tags?: string[];
}

export interface GrammarPoint {
  id: string;
  title: string;
  pattern: string;
  level: JLPTLevel;
  explanation: string;
  examples: ExampleSentence[];
  pitfall?: string;
}

export interface UnitQuizQuestion {
  id: string;
  type: 'meaning' | 'reading' | 'particle' | 'conjugation' | 'grammar';
  prompt: string;
  promptJp?: string;
  promptKana?: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
}

export interface LearningUnit {
  id: string;
  order: number;
  level: JLPTLevel;
  title: string;
  jpTitle: string;
  subtitle: string;
  icon: string;
  color: string;
  grammarPoints: GrammarPoint[];
  targetForms: ConjugationFormKey[];
  bossQuestions: UnitQuizQuestion[];
}

export interface KanaChar {
  hiragana: string;
  katakana: string;
  romaji: string;
  row: string;
  group: 'basic' | 'dakuten' | 'yoon';
}

export interface SRSCardState {
  itemId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
  lastReviewedAt?: number;
  correctCount: number;
  wrongCount: number;
}

export interface MistakeItem {
  id: string;
  kind: 'vocab' | 'conjugation' | 'grammar' | 'kana';
  prompt: string;
  expected: string;
  expectedKanji?: string;
  lastUserAnswer?: string;
  reason: string;
  vocabId?: string;
  formKey?: ConjugationFormKey;
  wrongCount: number;
  clearedCount: number;
  updatedAt: number;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  metric: 'srsReviews' | 'conjugations' | 'lessonsCompleted' | 'mistakesCleared' | 'kanaDrills';
  target: number;
  xpReward: number;
  grantsStreakFreeze?: boolean;
}

export interface DailyProgress {
  dateKey: string;
  srsReviews: number;
  conjugations: number;
  lessonsCompleted: number;
  mistakesCleared: number;
  kanaDrills: number;
  claimedMissionIds: string[];
}

export interface JLPTQuestion {
  id: string;
  section: 'vocab' | 'grammar' | 'listening';
  mondai: string; // e.g. '問題1 漢字読み', '問題2 文の文法2（★並べ替え）'
  subtype:
    | 'kanji-reading'
    | 'orthography'
    | 'context-vocab'
    | 'paraphrase'
    | 'usage'
    | 'grammar-choice'
    | 'star-order'
    | 'cloze-passage'
    | 'reading-short'
    | 'reading-medium'
    | 'info-search'
    | 'listening-task'
    | 'listening-point'
    | 'listening-expression'
    | 'listening-quick';
  prompt: string;
  passage?: string;
  starTemplate?: string;
  audioScript?: string;
  audioQuestion?: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
}

export interface JLPTMockSet {
  id: string;
  level: JLPTLevel;
  title: string;
  jpTitle: string;
  description: string;
  passScorePercent: number;
  sectionTimeMinutes: {
    vocab: number;
    grammar: number;
    listening: number;
  };
  questions: JLPTQuestion[];
}

export interface JLPTAttemptResult {
  id: string;
  mockSetId: string;
  level: JLPTLevel;
  completedAt: number;
  totalQuestions: number;
  correctCount: number;
  percent: number;
  passed: boolean;
  sectionScores: {
    vocab: { correct: number; total: number };
    grammar: { correct: number; total: number };
    listening: { correct: number; total: number };
  };
  answers: Record<string, number>;
}

export interface UserAccountProfile {
  email?: string;
  displayName?: string;
  photoURL?: string;
  lastLoginAt?: number;
}

export interface UserProgress {
  accountProfile?: UserAccountProfile;
  xp: number;
  streak: number;
  streakFreezes: number;
  lastActiveDate: string;
  bestCombo: number;
  unlockedUnitIds: string[];
  completedLessonUnitIds: string[];
  completedDrillUnitIds: string[];
  completedBossUnitIds: string[];
  chapterTestsPassed?: Record<string, { vocab?: boolean; tense?: boolean; boss?: boolean; ai?: boolean }>;
  chapterTestGrades?: Record<string, { vocab?: TestGrade; tense?: TestGrade; boss?: TestGrade; ai?: TestGrade }>;
  milestoneGrades?: Record<string, TestGrade>;
  srsCards: Record<string, SRSCardState>;
  mistakeBank: Record<string, MistakeItem>;
  daily: DailyProgress;
  jlptHistory: JLPTAttemptResult[];
  preferences: {
    showFurigana: boolean;
    speechRate: 0.75 | 1.0;
    darkMode: boolean;
    includeListening?: boolean;
  };
  updatedAt: number;
}

export type AppView =
  | 'dashboard'
  | 'kana'
  | 'path'
  | 'vocab'
  | 'grammar'
  | 'conjugation'
  | 'mistakes'
  | 'jlpt'
  | 'admin';

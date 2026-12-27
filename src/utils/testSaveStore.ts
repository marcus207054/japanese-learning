import { DynamicQuestion, PracticeFocus } from './questionGenerator';

const CHAPTER_TEST_SAVE_KEY = 'kotoba_dojo_saved_chapter_tests_v1';
const JLPT_SAVE_KEY = 'kotoba_dojo_saved_jlpt_v1';

export type ChapterTestKind = 'vocab' | 'tense' | 'boss' | 'ai' | 'milestone';

export interface SavedChapterTest {
  saveKey: string; // `${chapterId}::${testKind}`
  chapterId: string;
  testKind: ChapterTestKind;
  focus: PracticeFocus;
  isPlacementSkip: boolean;
  questions: DynamicQuestion[];
  idx: number;
  correctCount: number;
  bossHp: number;
  playerHp: number;
  specialGauge: number;
  combo: number;
  savedAt: number;
}

export interface SavedJLPTExam {
  mockSetId: string;
  section: 'vocab' | 'grammar' | 'listening';
  secondsLeft: number;
  answers: Record<string, number>;
  replaysUsed: Record<string, number>;
  savedAt: number;
}

function readMap<T>(storageKey: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, T>;
  } catch {
    return {};
  }
}

function writeMap<T>(storageKey: string, map: Record<string, T>): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function makeChapterTestSaveKey(
  chapterId: string,
  testKind: ChapterTestKind
): string {
  return `${chapterId}::${testKind}`;
}

function sanitizeSavedQuestions(questions: DynamicQuestion[]): DynamicQuestion[] {
  return questions.map((q) => {
    if (q.subPrompt && (q.subPrompt.startsWith('文法概念：') || q.subPrompt.startsWith('詞義：'))) {
      const label = q.subPrompt.replace(/^(文法概念：|詞義：)/, '');
      const prefix = q.subPrompt.startsWith('詞義：') ? '詞義提示：' : '文法提示：';
      const { subPrompt: _removed, ...rest } = q;
      return {
        ...rest,
        hintText: q.hintText ?? `${prefix}${label}`,
      };
    }
    return q;
  });
}

export function getSavedChapterTest(
  chapterId: string,
  testKind: ChapterTestKind
): SavedChapterTest | null {
  const map = readMap<SavedChapterTest>(CHAPTER_TEST_SAVE_KEY);
  const found = map[makeChapterTestSaveKey(chapterId, testKind)] ?? null;
  if (!found) return null;
  return {
    ...found,
    questions: sanitizeSavedQuestions(found.questions ?? []),
  };
}

export function saveChapterTestSnapshot(snapshot: SavedChapterTest): void {
  const map = readMap<SavedChapterTest>(CHAPTER_TEST_SAVE_KEY);
  map[snapshot.saveKey] = snapshot;
  writeMap(CHAPTER_TEST_SAVE_KEY, map);
}

export function clearSavedChapterTest(
  chapterId: string,
  testKind: ChapterTestKind
): void {
  const map = readMap<SavedChapterTest>(CHAPTER_TEST_SAVE_KEY);
  delete map[makeChapterTestSaveKey(chapterId, testKind)];
  writeMap(CHAPTER_TEST_SAVE_KEY, map);
}

export function getSavedJLPTExam(mockSetId: string): SavedJLPTExam | null {
  const map = readMap<SavedJLPTExam>(JLPT_SAVE_KEY);
  return map[mockSetId] ?? null;
}

export function saveJLPTExamSnapshot(snapshot: SavedJLPTExam): void {
  const map = readMap<SavedJLPTExam>(JLPT_SAVE_KEY);
  map[snapshot.mockSetId] = snapshot;
  writeMap(JLPT_SAVE_KEY, map);
}

export function clearSavedJLPTExam(mockSetId: string): void {
  const map = readMap<SavedJLPTExam>(JLPT_SAVE_KEY);
  delete map[mockSetId];
  writeMap(JLPT_SAVE_KEY, map);
}

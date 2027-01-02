import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Gamepad2,
  Lock,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  Swords,
  Unlock,
  Wand2,
} from 'lucide-react';
import {
  CHAPTERS,
  ChapterDefinition,
  getCumulativePool,
  getVocabForChapterOnly,
} from '../data/chapters';
import { getChapterTenseTestPlan } from '../data/grammarDrills';
import { MILESTONE_EXAMS, MilestoneExamDef, MilestoneStageDef, MilestoneTrackDef } from '../data/milestones';
import { FORM_META_MAP, posBadgeLabel } from '../utils/conjugationEngine';
import {
  DynamicQuestion,
  generateMilestoneQuestions,
  PracticeFocus,
} from '../utils/questionGenerator';
import { generateGeminiChapterQuestions, isGeminiConfigured } from '../services/gemini';
import { useApp } from '../context/AppContext';
import { AudioButton } from './AudioButton';
import { WordDropGame } from './games/WordDropGame';
import { SpeedMatchGame } from './games/SpeedMatchGame';
import { TileBuilderGame } from './games/TileBuilderGame';
import { AudioSniperGame } from './games/AudioSniperGame';
import { MixturePracticeGame } from './games/MixturePracticeGame';
import { HandwritingGame } from './games/HandwritingGame';
import { RpgBossBattle } from './games/RpgBossBattle';
import { TenseGuideCard } from './TenseGuideCard';
import { GrammarSentenceAnimator } from './GrammarSentenceAnimator';
import {
  ChapterTestKind,
  clearSavedChapterTest,
  getSavedChapterTest,
  SavedChapterTest,
} from '../utils/testSaveStore';
import { getRomajiKanaPreview, matchesVocabSearch } from '../utils/japaneseSearch';
import { calculateUnitAverageGrade } from '../utils/gradingEngine';
import { GradeStamp } from './GradeStamp';
import { PartOfSpeech, TestGrade } from '../types';

type ChapterTab = 'vocab-learn' | 'tense-learn' | 'arcade' | 'test';
type ArcadeKind = 'mixture' | 'word-drop' | 'speed-match' | 'tile' | 'audio-sniper' | 'handwriting';

export const LearningPath: React.FC = () => {
  const {
    progress,
    completeUnitLesson,
    recordChapterTestPass,
    recordChapterTestFail,
    recordMilestoneGrade,
    unlockUnit,
  } = useApp();

  const [selectedChapter, setSelectedChapter] = useState<ChapterDefinition | null>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<MilestoneExamDef | null>(null);
  const [tab, setTab] = useState<ChapterTab>('vocab-learn');
  const [practiceFocus, setPracticeFocus] = useState<PracticeFocus>('mixed');
  const [arcadeKind, setArcadeKind] = useState<ArcadeKind>('mixture');
  const [theaterFullscreen, setTheaterFullscreen] = useState(false);
  const [showPrevTenseGuides, setShowPrevTenseGuides] = useState(false);
  const [chapterSearch, setChapterSearch] = useState('');
  const [chapterPosFilter, setChapterPosFilter] = useState<'ALL' | PartOfSpeech>('ALL');

  const [activeBattle, setActiveBattle] = useState<{
    testKind: ChapterTestKind;
    focus: PracticeFocus;
    isPlacementSkip: boolean;
    customQuestions?: DynamicQuestion[];
    resumeSnapshot?: SavedChapterTest | null;
    milestone?: MilestoneExamDef;
    milestoneTrack?: MilestoneTrackDef;
  } | null>(null);

  const [resumePrompt, setResumePrompt] = useState<{
    chapter: ChapterDefinition;
    testKind: ChapterTestKind;
    focus: PracticeFocus;
    isPlacementSkip: boolean;
    snapshot: SavedChapterTest;
    milestone?: MilestoneExamDef;
    milestoneTrack?: MilestoneTrackDef;
  } | null>(null);

  const requestStartMilestoneTest = (
    ms: MilestoneExamDef,
    track: MilestoneTrackDef,
    testKind: 'vocab' | 'tense' | 'boss',
    focus: PracticeFocus
  ) => {
    const anchorChapter =
      CHAPTERS.find((c) => c.order === track.toChapterOrder) ?? CHAPTERS[0];
    const saved = getSavedChapterTest(track.id, testKind);
    if (saved && saved.idx > 0 && saved.idx < saved.questions.length) {
      setResumePrompt({
        chapter: anchorChapter,
        testKind,
        focus,
        isPlacementSkip: false,
        snapshot: saved,
        milestone: ms,
        milestoneTrack: track,
      });
      return;
    }
    clearSavedChapterTest(track.id, testKind);
    const qs = generateMilestoneQuestions(
      track,
      focus,
      progress.preferences.includeListening !== false
    );
    setSelectedChapter(anchorChapter);
    setActiveBattle({
      testKind,
      focus,
      isPlacementSkip: false,
      customQuestions: qs,
      resumeSnapshot: null,
      milestone: ms,
      milestoneTrack: track,
    });
    pushPathStep(anchorChapter.id, 'test', true, false);
  };

  const launchMilestoneAiChallenge = async (ms: MilestoneExamDef, track: MilestoneTrackDef) => {
    const anchorChapter =
      CHAPTERS.find((c) => c.order === track.toChapterOrder) ?? CHAPTERS[0];
    setAiLoading(true);
    setAiError(null);
    try {
      const aiQs = await generateGeminiChapterQuestions({
        chapterOrder: track.toChapterOrder,
        fromChapterOrder: track.fromChapterOrder,
        focus: 'mixed',
        count: 10,
      });
      clearSavedChapterTest(track.id, 'ai');
      setSelectedChapter(anchorChapter);
      setActiveBattle({
        testKind: 'ai',
        focus: 'mixed',
        isPlacementSkip: false,
        customQuestions: aiQs,
        resumeSnapshot: null,
        milestone: ms,
        milestoneTrack: track,
      });
      pushPathStep(anchorChapter.id, 'test', true, false);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI 連線失敗');
    } finally {
      setAiLoading(false);
    }
  };

  const requestStartTest = (
    chapter: ChapterDefinition,
    testKind: ChapterTestKind,
    focus: PracticeFocus,
    isPlacementSkip: boolean
  ) => {
    const saved = getSavedChapterTest(chapter.id, testKind);
    if (saved && saved.idx > 0 && saved.idx < saved.questions.length) {
      setResumePrompt({ chapter, testKind, focus, isPlacementSkip, snapshot: saved });
      return;
    }
    clearSavedChapterTest(chapter.id, testKind);
    setSelectedChapter(chapter);
    setActiveBattle({ testKind, focus, isPlacementSkip, resumeSnapshot: null });
    pushPathStep(chapter.id, 'test', true, false);
  };

  // Push History state on every sub-step so Browser Back ALWAYS returns to the previous step!
  const pushPathStep = (
    chapterId: string | null,
    nextTab: ChapterTab = 'vocab-learn',
    inBattle = false,
    fullscreen = false
  ) => {
    window.history.pushState(
      { view: 'path', chapterId, tab: nextTab, inBattle, fullscreen },
      ''
    );
  };

  useEffect(() => {
    const handlePop = (e: PopStateEvent) => {
      const st = e.state as {
        view?: string;
        chapterId?: string | null;
        tab?: ChapterTab;
        inBattle?: boolean;
        fullscreen?: boolean;
      } | null;

      if (!st || st.view !== 'path') return;

      if (!st.chapterId) {
        setSelectedChapter(null);
        setSelectedMilestone(null);
        setActiveBattle(null);
        setTheaterFullscreen(false);
      } else {
        const ch = CHAPTERS.find((c) => c.id === st.chapterId) ?? null;
        setSelectedChapter(ch);
        setTab(st.tab ?? 'vocab-learn');
        if (!st.inBattle) setActiveBattle(null);
        setTheaterFullscreen(Boolean(st.fullscreen));
      }
    };

    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const returnToRoadmap = () => {
    setTheaterFullscreen(false);
    setActiveBattle(null);
    setSelectedMilestone(null);
    setSelectedChapter(null);
    window.history.replaceState({ view: 'path', chapterId: null }, '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBackStep = () => {
    if (theaterFullscreen) {
      setTheaterFullscreen(false);
    } else if (activeBattle) {
      setActiveBattle(null);
    } else {
      returnToRoadmap();
    }
  };

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const chapterVocabOnly = useMemo(
    () => (selectedChapter ? getVocabForChapterOnly(selectedChapter.id) : []),
    [selectedChapter]
  );

  const chapterKanaPreview = useMemo(() => getRomajiKanaPreview(chapterSearch), [chapterSearch]);

  const filteredChapterVocab = useMemo(() => {
    return chapterVocabOnly.filter((w) => {
      if (chapterPosFilter !== 'ALL' && w.pos !== chapterPosFilter) return false;
      return matchesVocabSearch(w, chapterSearch);
    });
  }, [chapterVocabOnly, chapterSearch, chapterPosFilter]);

  const cumulativePool = useMemo(
    () => (selectedChapter ? getCumulativePool(selectedChapter.order) : null),
    [selectedChapter]
  );

  const tenseTestPlan = useMemo(
    () => (selectedChapter ? getChapterTenseTestPlan(selectedChapter.order) : null),
    [selectedChapter]
  );

  const launchGeminiChallenge = async () => {
    if (!selectedChapter) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const aiQs = await generateGeminiChapterQuestions({
        chapterOrder: selectedChapter.order,
        focus: selectedChapter.isVocabOnly ? 'vocab' : 'mixed',
        count: 10,
      });
      clearSavedChapterTest(selectedChapter.id, 'ai');
      setActiveBattle({
        testKind: 'ai',
        focus: selectedChapter.isVocabOnly ? 'vocab' : 'mixed',
        isPlacementSkip: false,
        customQuestions: aiQs,
        resumeSnapshot: null,
      });
      pushPathStep(selectedChapter.id, 'test', true, false);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI 連線失敗');
    } finally {
      setAiLoading(false);
    }
  };

  const renderChapterCard = (ch: ChapterDefinition) => {
    const unlocked = progress.unlockedUnitIds.includes(ch.id);
    const allCleared = progress.completedBossUnitIds.includes(ch.id);
    const passed = progress.chapterTestsPassed?.[ch.id] ?? {};
    const grades = progress.chapterTestGrades?.[ch.id];
    const unitAvgGrade = calculateUnitAverageGrade(grades, ch.isVocabOnly, passed);
    const hasAnyProgress = Boolean(
      passed.vocab ||
        passed.tense ||
        passed.boss ||
        grades?.vocab ||
        grades?.tense ||
        grades?.boss ||
        getSavedChapterTest(ch.id, 'vocab')?.idx ||
        getSavedChapterTest(ch.id, 'tense')?.idx ||
        getSavedChapterTest(ch.id, 'boss')?.idx
    );
    const unitStampValue = unitAvgGrade ?? (unlocked ? (hasAnyProgress ? 'WIP' : 'PENDING') : null);
    const wordsCount = getVocabForChapterOnly(ch.id).length;

    return (
      <div
        key={ch.id}
        className={`relative overflow-hidden stationery-card p-5 flex flex-col justify-between gap-3.5 transition-all ${
          !unlocked ? 'opacity-80' : 'hover:border-vermilion-500 hover-lift'
        }`}
      >
        {unitStampValue && (
          <GradeStamp grade={unitStampValue} variant="overlay" size="md" />
        )}
        <div className="relative z-10 space-y-2">
          <div className={`h-1.5 w-full rounded-full bg-gradient-to-r ${ch.color}`} />
          <div className="flex items-center justify-between gap-1 pt-1">
            <div className="flex flex-wrap items-center gap-1">
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  ch.level === 'N5'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                }`}
              >
                第 {ch.order} 課 · {ch.level}
              </span>
              {ch.isVocabOnly && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  📚 詞彙專攻
                </span>
              )}
            </div>
            {allCleared ? (
              <span className="text-[11px] font-bold text-matcha-600 dark:text-matcha-500 flex items-center gap-0.5 shrink-0">
                <CheckCircle2 size={13} /> 已過關
              </span>
            ) : unlocked ? (
              <span className="text-[11px] font-bold text-indigojp-500 flex items-center gap-0.5 shrink-0">
                <Unlock size={12} /> 已解鎖
              </span>
            ) : (
              <span className="text-[11px] font-bold opacity-55 flex items-center gap-0.5 shrink-0">
                <Lock size={12} /> 未解鎖
              </span>
            )}
          </div>

          <div className="flex items-start justify-between gap-2">
            <h2 className="font-display font-bold text-sm leading-snug">{ch.title}</h2>
            <span className="text-2xl shrink-0">{ch.bossEmoji}</span>
          </div>

          <p className="text-[11px] opacity-75 line-clamp-2">{ch.subtitle}</p>

          <div className="flex flex-wrap gap-1 pt-0.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-washi-100 dark:bg-ink-900">
              {wordsCount} 個新詞
            </span>
            {ch.newForms.length > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-500">
                +{ch.newForms.length} 種時態
              </span>
            )}
          </div>

          {unlocked && (
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold pt-1">
              <span className={`inline-flex items-center gap-1 ${passed.vocab ? 'text-matcha-600 dark:text-matcha-500' : 'opacity-55'}`}>
                {passed.vocab ? '✓' : '○'} 詞彙
                {grades?.vocab && <GradeStamp grade={grades.vocab} size="xs" />}
              </span>
              {!ch.isVocabOnly && (
                <span className={`inline-flex items-center gap-1 ${passed.tense ? 'text-matcha-600 dark:text-matcha-500' : 'opacity-55'}`}>
                  · {passed.tense ? '✓' : '○'} 時態
                  {grades?.tense && <GradeStamp grade={grades.tense} size="xs" />}
                </span>
              )}
              <span className={`inline-flex items-center gap-1 ${passed.boss ? 'text-matcha-600 dark:text-matcha-500' : 'opacity-55'}`}>
                · {passed.boss ? '✓' : '○'} Boss
                {grades?.boss && <GradeStamp grade={grades.boss} size="xs" />}
              </span>
            </div>
          )}
        </div>

        {unlocked ? (
          <button
            onClick={() => {
              setSelectedChapter(ch);
              setTab('vocab-learn');
              setPracticeFocus(ch.isVocabOnly ? 'vocab' : 'mixed');
              setActiveBattle(null);
              setShowPrevTenseGuides(false);
              setChapterSearch('');
              setChapterPosFilter('ALL');
              pushPathStep(ch.id, 'vocab-learn', false, false);
            }}
            className="w-full py-2.5 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold text-xs hover:opacity-90"
          >
            進入第 {ch.order} 課（學・玩・考）→
          </button>
        ) : (
          <button
            onClick={() => {
              setSelectedChapter(ch);
              setTab('test');
              setActiveBattle({
                testKind: 'boss',
                focus: ch.isVocabOnly ? 'vocab' : 'mixed',
                isPlacementSkip: true,
              });
              pushPathStep(ch.id, 'test', true, false);
            }}
            className="w-full py-2 rounded-xl border border-dashed border-indigojp-500 text-indigojp-600 dark:text-indigo-300 hover:bg-indigojp-500/10 text-[11px] font-bold flex items-center justify-center gap-1"
          >
            <Sparkles size={12} /> 跳級解鎖試（即時跳去此課）
          </button>
        )}
      </div>
    );
  };

  const getMilestoneStagesSummary = (ms: MilestoneExamDef) => {
    const GRADE_SCORE: Record<TestGrade, number> = { 'A+': 4, A: 3, B: 2, C: 1, F: 0 };
    const stageStates = ms.stages.map((st, idx) => {
      const passed = Boolean(progress.chapterTestsPassed?.[st.storageId]?.[st.testKind]);
      const grade = progress.chapterTestGrades?.[st.storageId]?.[st.testKind];
      const saved = getSavedChapterTest(st.storageId, st.testKind);
      const prevPassed =
        idx === 0
          ? true
          : Boolean(
              progress.chapterTestsPassed?.[ms.stages[idx - 1].storageId]?.[
                ms.stages[idx - 1].testKind
              ]
            );
      return {
        stage: st,
        passed,
        grade,
        saved,
        isUnlocked: prevPassed,
      };
    });

    const clearedCount = stageStates.filter((s) => s.passed).length;
    const allCleared = clearedCount === stageStates.length && stageStates.length > 0;
    const anyProgress = stageStates.some((s) => Boolean(s.passed || s.grade || s.saved?.idx));

    let overallAvgGrade: TestGrade | null = null;
    if (allCleared) {
      const scores = stageStates.map((s) => GRADE_SCORE[s.grade ?? 'A']);
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      if (avg >= 3.7) overallAvgGrade = 'A+';
      else if (avg >= 2.7) overallAvgGrade = 'A';
      else if (avg >= 1.7) overallAvgGrade = 'B';
      else overallAvgGrade = 'C';
    }

    return { stageStates, clearedCount, totalCount: stageStates.length, allCleared, anyProgress, overallAvgGrade };
  };

  const stageToTrack = (st: MilestoneStageDef, totalStages: number): MilestoneTrackDef => ({
    id: st.storageId,
    kind: st.stageNumber === totalStages ? 'overall' : 'recent',
    label: `第 ${st.stageNumber} 關：${st.title}`,
    fromChapterOrder: st.fromChapterOrder,
    toChapterOrder: st.toChapterOrder,
    questionCount: st.questionCount,
    maxHearts: st.maxHearts,
  });

  const renderMilestoneGridCard = (ms: MilestoneExamDef) => {
    const anchorCh = CHAPTERS.find((c) => c.order === ms.afterChapterOrder);
    const nextCh = CHAPTERS.find((c) => c.order === ms.afterChapterOrder + 1);
    const unlocked = Boolean(
      (anchorCh && progress.completedBossUnitIds.includes(anchorCh.id)) ||
        (nextCh && progress.unlockedUnitIds.includes(nextCh.id))
    );

    const { stageStates, clearedCount, totalCount, allCleared, anyProgress, overallAvgGrade } =
      getMilestoneStagesSummary(ms);

    const cardStamp =
      overallAvgGrade ?? (unlocked ? (anyProgress ? 'WIP' : 'PENDING') : null);

    return (
      <div
        key={ms.id}
        className={`relative overflow-hidden rounded-2xl p-5 flex flex-col justify-between gap-3.5 transition-all border-[3px] border-dashed shadow-stationery ${
          unlocked
            ? 'bg-gradient-to-br from-amber-50 via-orange-50/80 to-rose-50/60 dark:from-amber-950/45 dark:via-ink-800 dark:to-rose-950/35 border-orange-500 dark:border-amber-400 hover:border-vermilion-500 hover-lift'
            : 'bg-amber-50/50 dark:bg-amber-950/20 border-orange-500 dark:border-amber-500'
        }`}
      >
        {cardStamp && <GradeStamp grade={cardStamp} variant="overlay" size="md" />}

        <div className="relative z-10 space-y-2">
          <div className={`h-1.5 w-full rounded-full bg-gradient-to-r ${ms.color}`} />
          <div className="flex items-center justify-between gap-1 pt-1">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300">
              🏆 階段大考 {ms.order} · {ms.level}
            </span>
            {allCleared ? (
              <span className="text-[11px] font-bold text-matcha-600 dark:text-matcha-400 flex items-center gap-0.5 shrink-0">
                <CheckCircle2 size={13} /> 已全破
              </span>
            ) : unlocked ? (
              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-0.5 shrink-0">
                <Unlock size={12} /> 已解鎖
              </span>
            ) : (
              <span className="text-[11px] font-bold opacity-55 flex items-center gap-0.5 shrink-0">
                <Lock size={12} /> 未解鎖
              </span>
            )}
          </div>

          <div className="flex items-start justify-between gap-2">
            <h2 className="font-display font-bold text-sm leading-snug">{ms.shortTitle}</h2>
            <span className="text-2xl shrink-0">{ms.bossEmoji}</span>
          </div>

          <p className="text-[11px] opacity-80 line-clamp-2">{ms.subtitle}</p>

          {/* Mini Stage Ladder Progress Dots */}
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            {stageStates.map((s) => (
              <span
                key={s.stage.stageNumber}
                className={`text-[10px] font-black px-1.5 py-0.5 rounded border ${
                  s.passed
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : s.isUnlocked && unlocked
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-200'
                    : 'bg-white/60 dark:bg-ink-900/60 border-washi-300 dark:border-ink-700 opacity-60'
                }`}
              >
                {s.passed ? `✓${s.stage.stageNumber}` : s.isUnlocked && unlocked ? `▶${s.stage.stageNumber}` : `🔒${s.stage.stageNumber}`}
              </span>
            ))}
            <span className="text-[10px] font-bold opacity-75 ml-0.5">
              ({clearedCount}/{totalCount} 關)
            </span>
          </div>
        </div>

        {unlocked ? (
          <button
            onClick={() => {
              setSelectedMilestone(ms);
              setAiError(null);
              pushPathStep(null, 'test', false, false);
            }}
            className="relative z-10 w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-vermilion-500 hover:opacity-95 text-white font-bold text-xs shadow-sm"
          >
            進入逐關闖關（{totalCount} 關＋AI）→
          </button>
        ) : (
          <div className="relative z-10 w-full py-2 rounded-xl border border-dashed border-amber-500/40 text-center text-[11px] font-bold opacity-70">
            完成第 {ms.afterChapterOrder} 課自動解鎖
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // ACTIVE JRPG BATTLE / TEST VIEW (handles Chapter Tests & Milestone Tests)
  // =========================================================================
  if (activeBattle && selectedChapter) {
    const activeTrack = activeBattle.milestoneTrack;
    const isMilestoneMode = Boolean(activeBattle.milestone && activeTrack);
    return (
      <div className="space-y-4">
        <button
          onClick={() => {
            if (isMilestoneMode) {
              setActiveBattle(null);
              setSelectedChapter(null);
            } else {
              goBackStep();
            }
          }}
          className="text-xs font-bold inline-flex items-center gap-1.5 opacity-75 hover:opacity-100"
        >
          <ArrowLeft size={15} /> {isMilestoneMode ? '返回階段大考頁面' : '返回上一步'}
        </button>
        <RpgBossBattle
          chapter={selectedChapter}
          testKind={activeBattle.testKind}
          focus={activeBattle.focus}
          customQuestions={activeBattle.customQuestions}
          resumeSnapshot={activeBattle.resumeSnapshot}
          isPlacementSkip={activeBattle.isPlacementSkip}
          saveIdOverride={activeTrack?.id}
          titleOverride={
            isMilestoneMode && activeBattle.milestone && activeTrack
              ? `${activeBattle.milestone.shortTitle} · ${
                  activeBattle.testKind === 'vocab'
                    ? '詞彙專項試'
                    : activeBattle.testKind === 'tense'
                    ? '時態與文法試'
                    : activeBattle.testKind === 'ai'
                    ? 'AI 情景挑戰'
                    : '綜合 Boss 戰'
                }（${activeTrack.label}）`
              : undefined
          }
          bossNameOverride={activeBattle.milestone?.bossName}
          bossEmojiOverride={activeBattle.milestone?.bossEmoji}
          maxHeartsOverride={activeBattle.testKind === 'ai' ? 5 : activeTrack?.maxHearts}
          onWin={(grade) => {
            if (isMilestoneMode && activeTrack && activeBattle.testKind !== 'milestone') {
              recordChapterTestPass(activeTrack.id, activeBattle.testKind, grade);
            } else if (activeBattle.isPlacementSkip) {
              unlockUnit(selectedChapter.id);
            } else if (activeBattle.testKind !== 'milestone') {
              recordChapterTestPass(selectedChapter.id, activeBattle.testKind, grade);
            }
          }}
          onFail={() => {
            if (isMilestoneMode && activeTrack && activeBattle.testKind !== 'milestone') {
              recordChapterTestFail(activeTrack.id, activeBattle.testKind);
            } else if (!activeBattle.isPlacementSkip && activeBattle.testKind !== 'milestone') {
              recordChapterTestFail(selectedChapter.id, activeBattle.testKind);
            }
          }}
          onExit={() => {
            if (isMilestoneMode) {
              setActiveBattle(null);
              setSelectedChapter(null);
            } else {
              goBackStep();
            }
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // MILESTONE GRAND EXAM HUB — SEQUENTIAL ONE-BY-ONE PROGRESSION LADDER + AI
  // =========================================================================
  if (selectedMilestone) {
    const { stageStates, clearedCount, totalCount, allCleared, anyProgress, overallAvgGrade } =
      getMilestoneStagesSummary(selectedMilestone);
    const aiTrack: MilestoneTrackDef = {
      id: selectedMilestone.aiStorageId,
      kind: 'overall',
      label: `AI 階段情景挑戰（第 ${selectedMilestone.aiFromChapterOrder}–${selectedMilestone.aiToChapterOrder} 課）`,
      fromChapterOrder: selectedMilestone.aiFromChapterOrder,
      toChapterOrder: selectedMilestone.aiToChapterOrder,
      questionCount: 10,
      maxHearts: 6,
    };
    const aiPassed = Boolean(progress.chapterTestsPassed?.[selectedMilestone.aiStorageId]?.ai);
    const aiGrade = progress.chapterTestGrades?.[selectedMilestone.aiStorageId]?.ai;
    const progressPct = Math.round((clearedCount / Math.max(1, totalCount)) * 100);

    const ACCENT_BTN: Record<MilestoneStageDef['accent'], string> = {
      emerald: 'bg-emerald-600 hover:bg-emerald-700',
      indigo: 'bg-indigojp-500 hover:bg-indigojp-600',
      orange: 'bg-orange-500 hover:bg-orange-600',
      rose: 'bg-rose-600 hover:bg-rose-700',
      vermilion: 'bg-vermilion-500 hover:bg-vermilion-600 shadow-arcade',
    };

    const ACCENT_BADGE: Record<MilestoneStageDef['accent'], string> = {
      emerald: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
      indigo: 'bg-indigojp-500/15 text-indigojp-700 dark:text-indigo-300',
      orange: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
      rose: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
      vermilion: 'bg-vermilion-500/15 text-vermilion-600 dark:text-vermilion-400',
    };

    return (
      <div className="space-y-6 animate-tab-in max-w-4xl mx-auto">
        <button
          onClick={() => setSelectedMilestone(null)}
          className="text-xs font-bold inline-flex items-center gap-1.5 opacity-75 hover:opacity-100 hover:-translate-x-0.5 transition-all"
        >
          <ArrowLeft size={15} /> 返回 24 課學習路線
        </button>

        {/* Milestone Header Card */}
        <div className="relative overflow-hidden rounded-2xl shadow-stationery p-6 border-[3px] border-dashed border-orange-500 dark:border-amber-400 bg-gradient-to-r from-amber-50/85 via-white to-orange-50/75 dark:from-amber-950/45 dark:via-ink-800 dark:to-orange-950/35 space-y-4">
          <GradeStamp
            grade={overallAvgGrade ?? (anyProgress ? 'WIP' : 'PENDING')}
            variant="overlay"
            size="lg"
          />

          <div className="relative z-10 flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${selectedMilestone.color} text-white flex items-center justify-center text-3xl shadow-md shrink-0 animate-float`}
            >
              {selectedMilestone.bossEmoji}
            </div>
            <div>
              <div className="text-xs font-black text-amber-700 dark:text-amber-300">
                🏆 階段綜合大考 {selectedMilestone.order} · JLPT {selectedMilestone.level} · 逐關爬塔制
              </div>
              <h1 className="text-xl md:text-2xl font-display font-bold">
                {selectedMilestone.title}
              </h1>
              <p className="text-xs opacity-80 mt-0.5">{selectedMilestone.subtitle}</p>
            </div>
          </div>

          {/* Ladder Progress Bar */}
          <div className="relative z-10 pt-2 border-t border-amber-500/20 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>
                🗼 闖關進度：已通過 <strong>{clearedCount} / {totalCount}</strong> 關（必須順序過關先會解鎖下一關）
              </span>
              <span className={allCleared ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}>
                {allCleared ? '✅ 全數通關！已蓋上總評印章' : `${progressPct}%`}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-washi-200 dark:bg-ink-900 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500 rounded-full transition-all duration-700 xp-bar-shine"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* VERTICAL ONE-BY-ONE PROGRESSION LADDER */}
        <div className="relative space-y-4">
          {stageStates.map(({ stage, passed, grade, saved, isUnlocked }, idx) => {
            const isCurrentActive = isUnlocked && !passed;
            const isLast = idx === stageStates.length - 1;
            const trackObj = stageToTrack(stage, totalCount);

            return (
              <div key={`${stage.storageId}-${stage.testKind}-${stage.stageNumber}`} className="relative flex gap-3 sm:gap-4 items-stretch">
                {/* Left Vertical Step Spine */}
                <div className="flex flex-col items-center shrink-0 pt-5">
                  <div
                    className={`w-10 h-10 rounded-full font-display font-black text-sm flex items-center justify-center border-2 transition-all z-10 ${
                      passed
                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                        : isCurrentActive
                        ? 'bg-gradient-to-br from-amber-500 to-vermilion-500 border-amber-400 text-white shadow-arcade animate-pulse-glow'
                        : 'bg-washi-100 dark:bg-ink-900 border-washi-300 dark:border-ink-700 text-ink-700/50 dark:text-washi-300/40'
                    }`}
                  >
                    {passed ? <CheckCircle2 size={18} /> : isUnlocked ? stage.stageNumber : <Lock size={15} />}
                  </div>
                  {!isLast && (
                    <div
                      className={`w-1 flex-1 min-h-[24px] rounded-full mt-1.5 transition-colors ${
                        passed
                          ? 'bg-emerald-500/70'
                          : 'bg-washi-200 dark:bg-ink-700'
                      }`}
                    />
                  )}
                </div>

                {/* Right Stage Card (One-by-One Full Width) */}
                <div
                  className={`flex-1 relative overflow-hidden stationery-card p-5 sm:p-6 transition-all ${
                    passed
                      ? 'border-2 border-emerald-500/50'
                      : isCurrentActive
                      ? 'border-2 border-orange-500 dark:border-amber-400 shadow-md'
                      : 'opacity-65 bg-washi-100/70 dark:bg-ink-900/60'
                  }`}
                >
                  {isUnlocked && (
                    <GradeStamp
                      grade={grade ?? (saved?.idx ? 'WIP' : 'PENDING')}
                      variant="overlay"
                      size="lg"
                    />
                  )}

                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                        <span className={`px-2.5 py-0.5 rounded-full ${ACCENT_BADGE[stage.accent]}`}>
                          {stage.badge}
                        </span>
                        <span className="text-[11px] font-bold opacity-70">
                          第 {stage.fromChapterOrder}–{stage.toChapterOrder} 課 · {stage.questionCount} 題
                        </span>
                        {passed && (
                          <span className="text-emerald-600 dark:text-emerald-400">✓ 已過關</span>
                        )}
                        {isCurrentActive && (
                          <span className="text-orange-600 dark:text-amber-300">▶ 當前目標關卡</span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-display font-bold">
                        {isLast ? `${selectedMilestone.bossEmoji} ` : ''}
                        {stage.title}
                      </h3>
                      <p className="text-xs opacity-80 leading-relaxed">{stage.description}</p>
                    </div>

                    <div className="shrink-0 md:w-56">
                      {isUnlocked ? (
                        <button
                          onClick={() =>
                            requestStartMilestoneTest(
                              selectedMilestone,
                              trackObj,
                              stage.testKind,
                              stage.focus
                            )
                          }
                          className={`w-full py-3 px-4 rounded-xl text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 ${ACCENT_BTN[stage.accent]}`}
                        >
                          {isLast ? <Crown size={16} /> : <Swords size={15} />}
                          {saved?.idx
                            ? `繼續 (${saved.idx}/${saved.questions.length})`
                            : passed
                            ? `重考第 ${stage.stageNumber} 關`
                            : `開始第 ${stage.stageNumber} 關 →`}
                        </button>
                      ) : (
                        <div className="w-full py-2.5 px-3 rounded-xl border border-dashed border-washi-300 dark:border-ink-700 text-center text-xs font-bold opacity-75 flex items-center justify-center gap-1.5">
                          <Lock size={14} />
                          需先通過第 {stage.stageNumber - 1} 關
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* STANDALONE BONUS STAGE: AI Challenge (Always Playable, Independent AI Stamp) */}
        <div
          className={`relative overflow-hidden stationery-card p-6 border-2 ${
            aiPassed ? 'border-purple-500/60' : 'border-purple-500/35'
          } bg-gradient-to-r from-purple-500/5 via-white to-fuchsia-500/5 dark:from-purple-950/35 dark:via-ink-800 dark:to-fuchsia-950/25`}
        >
          <GradeStamp
            grade={
              aiGrade ??
              (getSavedChapterTest(selectedMilestone.aiStorageId, 'ai')?.idx ? 'WIP' : 'PENDING')
            }
            variant="overlay"
            styleVariant="ai"
            size="lg"
          />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-black">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300">
                  ✨ 額外特別關（隨時可挑戰 · 獨立 AI 印章）
                </span>
                {aiPassed && (
                  <span className="text-purple-600 dark:text-purple-300">✓ 已完成</span>
                )}
              </div>
              <h3 className="text-lg font-display font-bold flex items-center gap-1.5">
                <Wand2 size={18} className="text-purple-500" /> AI 階段情景挑戰（10 題）
              </h3>
              <p className="text-xs opacity-80">
                由 AI 老師根據第 {selectedMilestone.aiFromChapterOrder}–{selectedMilestone.aiToChapterOrder} 課範圍即時出 10 條跨課情景題！獨立蓋印，唔影響主線逐關解鎖同階段總評。
              </p>
              {aiError && <div className="text-[11px] text-rose-500 font-semibold">{aiError}</div>}
            </div>
            <button
              onClick={() => launchMilestoneAiChallenge(selectedMilestone, aiTrack)}
              disabled={aiLoading}
              className="shrink-0 md:w-56 py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm disabled:opacity-50"
            >
              {aiLoading
                ? 'AI 出題緊（10 題）...'
                : aiPassed
                ? '✨ 再玩 AI 階段挑戰'
                : '✨ 開始 AI 10 題特別關'}
            </button>
          </div>
        </div>

        {/* Continue / Restart Saved Milestone Test Modal */}
        {resumePrompt && resumePrompt.milestone && resumePrompt.milestoneTrack && (
          <div className="fixed inset-0 z-50 bg-ink-900/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="stationery-card max-w-md w-full p-6 space-y-4 animate-pop">
              <h3 className="text-lg font-display font-bold">📌 發現未完成嘅階段大考紀錄！</h3>
              <p className="text-sm opacity-85">
                你上次喺 <strong>{resumePrompt.milestoneTrack.label}</strong> 做到第{' '}
                <strong>
                  {resumePrompt.snapshot.idx} / {resumePrompt.snapshot.questions.length} 回合
                </strong>
                （答啱 {resumePrompt.snapshot.correctCount} 題 · 剩餘血量{' '}
                {resumePrompt.snapshot.playerHp} 滴）。請問想繼續上次進度，定係重新開始？
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  onClick={() => {
                    const p = resumePrompt;
                    setResumePrompt(null);
                    setSelectedChapter(p.chapter);
                    setActiveBattle({
                      testKind: p.testKind,
                      focus: p.focus,
                      isPlacementSkip: false,
                      resumeSnapshot: p.snapshot,
                      milestone: p.milestone,
                      milestoneTrack: p.milestoneTrack,
                    });
                    pushPathStep(p.chapter.id, 'test', true, false);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm shadow-arcade"
                >
                  ▶ 繼續上次進度
                </button>
                <button
                  onClick={() => {
                    const p = resumePrompt;
                    const tr = p.milestoneTrack!;
                    clearSavedChapterTest(tr.id, p.testKind);
                    setResumePrompt(null);
                    const qs = generateMilestoneQuestions(
                      tr,
                      p.focus,
                      progress.preferences.includeListening !== false
                    );
                    setSelectedChapter(p.chapter);
                    setActiveBattle({
                      testKind: p.testKind,
                      focus: p.focus,
                      isPlacementSkip: false,
                      customQuestions: qs,
                      resumeSnapshot: null,
                      milestone: p.milestone,
                      milestoneTrack: tr,
                    });
                    pushPathStep(p.chapter.id, 'test', true, false);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-washi-300 dark:border-ink-700 font-bold text-sm hover:border-vermilion-500"
                >
                  ↻ 重新開始
                </button>
              </div>
              <button
                onClick={() => setResumePrompt(null)}
                className="w-full py-1.5 text-xs font-bold opacity-60 hover:opacity-100"
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 24-CHAPTER ROADMAP VIEW (UNIFIED 4-COL GRID WITH INLINE TINTED MILESTONE CARDS)
  // =========================================================================
  if (!selectedChapter) {
    const n5Chapters = CHAPTERS.filter((c) => c.level === 'N5');
    const n4Chapters = CHAPTERS.filter((c) => c.level === 'N4');
    const milestoneByAfter = new Map(MILESTONE_EXAMS.map((m) => [m.afterChapterOrder, m]));

    const renderPhaseCards = (chapters: ChapterDefinition[]) => {
      const nodes: React.ReactNode[] = [];
      for (const ch of chapters) {
        nodes.push(renderChapterCard(ch));
        const ms = milestoneByAfter.get(ch.order);
        if (ms) nodes.push(renderMilestoneGridCard(ms));
      }
      return nodes;
    };

    return (
      <div className="space-y-8 animate-pop">
        <div className="stationery-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Compass className="text-vermilion-500" size={24} />
              24 課黃金節奏學習路線（50音 → JLPT N4）
            </h1>
            <p className="text-sm text-ink-700/80 dark:text-washi-300/80 mt-1">
              N5（12 課）＋ N4（12 課）共收錄 <strong>~1,500 個精選詞彙</strong>，穿插 3 課 <strong>📚 詞彙專攻</strong> 喘息單元及 <strong>6 張金色階段綜合大考卡</strong>（支援最新階段 36 題 ＋ 累積總考 50 題雙軌）！
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold shrink-0">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              第 1–12 課：JLPT N5
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300">
              第 13–24 課：JLPT N4
            </span>
          </div>
        </div>

        {/* N5 Unified Grid */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-display font-bold text-sm">
              JLPT N5 階段（第 1–12 課 ＋ 3 場階段大考）
            </span>
            <div className="h-px flex-1 bg-washi-200 dark:bg-ink-700" />
            <span className="text-xs font-bold opacity-70">~750 詞 · 10 種核心時態</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {renderPhaseCards(n5Chapters)}
          </div>
        </section>

        {/* N4 Unified Grid */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-xl bg-violet-600 text-white font-display font-bold text-sm">
              JLPT N4 階段（第 13–24 課 ＋ 3 場階段大考）
            </span>
            <div className="h-px flex-1 bg-washi-200 dark:bg-ink-700" />
            <span className="text-xs font-bold opacity-70">~750 詞 · 進階 12 種時態與敬語</span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {renderPhaseCards(n4Chapters)}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // CHAPTER DETAIL HUB
  // =========================================================================
  const passed = progress.chapterTestsPassed?.[selectedChapter.id] ?? {};
  const chapterGrades = progress.chapterTestGrades?.[selectedChapter.id];
  const unitOverallGrade = calculateUnitAverageGrade(
    chapterGrades,
    selectedChapter.isVocabOnly,
    passed
  );
  const allTestsDone = selectedChapter.isVocabOnly
    ? Boolean(passed.vocab && passed.boss)
    : Boolean(passed.vocab && passed.tense && passed.boss);

  return (
    <div className="space-y-6 animate-pop">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={returnToRoadmap}
          className="text-xs font-bold inline-flex items-center gap-1.5 opacity-75 hover:opacity-100 hover:-translate-x-0.5 transition-all"
        >
          <ArrowLeft size={15} /> 返回 24 課學習路線
        </button>
        {cumulativePool && (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-matcha-500/10 text-matcha-700 dark:text-matcha-400">
            🔒 已鎖定範圍：第 1–{selectedChapter.order} 課（{cumulativePool.allAllowedVocab.length} 詞 ·{' '}
            {cumulativePool.allAllowedForms.length} 種已學時態）
          </span>
        )}
      </div>

      {/* Chapter Header */}
      <div className="relative overflow-hidden stationery-card p-6 space-y-4">
        <GradeStamp
          grade={
            unitOverallGrade ??
            (passed.vocab ||
            passed.tense ||
            passed.boss ||
            getSavedChapterTest(selectedChapter.id, 'vocab')?.idx ||
            getSavedChapterTest(selectedChapter.id, 'tense')?.idx ||
            getSavedChapterTest(selectedChapter.id, 'boss')?.idx
              ? 'WIP'
              : 'PENDING')
          }
          variant="overlay"
          size="lg"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-washi-100 dark:bg-ink-900 flex items-center justify-center text-3xl border border-washi-200 dark:border-ink-700 animate-float">
              {selectedChapter.bossEmoji}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-black text-vermilion-500">
                <span>
                  第 {selectedChapter.order} 課 · JLPT {selectedChapter.level}
                </span>
                {selectedChapter.isVocabOnly && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    📚 詞彙專攻回
                  </span>
                )}
              </div>
              <h1 className="text-xl md:text-2xl font-display font-bold">{selectedChapter.title}</h1>
              <div className="text-xs font-jp opacity-75">{selectedChapter.jpTitle}</div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => completeUnitLesson(selectedChapter.id)}
              className="px-4 py-2 rounded-xl bg-matcha-500/15 text-matcha-700 dark:text-matcha-300 font-bold text-xs hover:bg-matcha-500/25 shrink-0"
            >
              ✓ 標記本課已溫習（+75 XP）
            </button>
          </div>
        </div>

        {/* 4 Separated Mode Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 border-t border-washi-200 dark:border-ink-700">
          {([
            { id: 'vocab-learn', label: `📖 詞彙學習 (${chapterVocabOnly.length})` },
            { id: 'tense-learn', label: '🧠 文法與時態課堂' },
            { id: 'arcade', label: '🎮 5大互動遊戲練習' },
            { id: 'test', label: allTestsDone ? '✅ 全部測驗已通過' : '⚔️ 通關測驗與 Boss 戰' },
          ] as const).map((t) => {
            const isTestTab = t.id === 'test';
            const isActive = tab === t.id;
            const tabClass = isTestTab
              ? allTestsDone
                ? isActive
                  ? 'bg-emerald-600 text-white shadow-arcade ring-2 ring-emerald-400/50'
                  : 'bg-emerald-500/15 border-2 border-emerald-500/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                : isActive
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-arcade ring-2 ring-amber-400/60'
                : 'bg-gradient-to-r from-amber-500/15 to-rose-500/15 dark:from-amber-500/20 dark:to-rose-500/20 border-2 border-amber-500 dark:border-amber-400 text-amber-800 dark:text-amber-200 hover:from-amber-500/25 hover:to-rose-500/25 animate-pulse-glow'
              : isActive
              ? 'bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 shadow-sm'
              : 'bg-washi-100 dark:bg-ink-900 hover:bg-washi-200/80 dark:hover:bg-ink-700';

            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  window.history.replaceState(
                    { view: 'path', chapterId: selectedChapter.id, tab: t.id, inBattle: false, fullscreen: false },
                    ''
                  );
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex flex-wrap items-center justify-center gap-1.5 transition-all active:scale-95 ${tabClass}`}
              >
                <span>{t.label}</span>
                {isTestTab && !allTestsDone && (
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/25 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    🔑 解鎖必過
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: VOCAB LEARN (WITH UNIT-SCOPED ROMAJI/KANA/CANTONESE SEARCH BAR) */}
      {tab === 'vocab-learn' && (
        <div key="tab-vocab" className="space-y-4 animate-tab-in">
          <div className="stationery-card p-4 flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:flex-1 min-w-0">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                value={chapterSearch}
                onChange={(e) => setChapterSearch(e.target.value)}
                placeholder={`搜尋第 ${selectedChapter.order} 課詞彙（漢字、平假名、廣東話或羅馬字如 a, no, su）...`}
                className="w-full pl-9 pr-20 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 text-sm focus:outline-none focus:border-vermilion-500"
              />
              {chapterKanaPreview && (
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-jp font-bold px-2 py-0.5 rounded-lg bg-vermilion-500/15 text-vermilion-600 dark:text-vermilion-400">
                  → {chapterKanaPreview}
                </span>
              )}
            </div>

            <select
              value={chapterPosFilter}
              onChange={(e) => setChapterPosFilter(e.target.value as 'ALL' | PartOfSpeech)}
              className="px-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 text-xs font-bold"
            >
              <option value="ALL">本課全部詞性</option>
              <option value="godan">五段動詞 (う)</option>
              <option value="ichidan">一段動詞 (る)</option>
              <option value="irregular">不規則動詞</option>
              <option value="i-adj">い形容詞</option>
              <option value="na-adj">な形容詞</option>
              <option value="noun">名詞</option>
              <option value="adverb">副詞</option>
              <option value="expression">常用表達</option>
            </select>

            <span className="text-xs font-semibold opacity-70">
              顯示 {filteredChapterVocab.length} / {chapterVocabOnly.length} 詞
            </span>
          </div>

          {filteredChapterVocab.length === 0 ? (
            <div className="stationery-card p-8 text-center text-sm opacity-75">
              本課搵唔到符合「{chapterSearch}」嘅詞彙。
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredChapterVocab.map((w) => {
                const badge = posBadgeLabel(w.pos);
                return (
                  <div key={w.id} className="stationery-card p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.colorClass}`}>
                          {badge.label}
                        </span>
                        <div className="font-jp font-black text-xl mt-1">
                          {w.kanji}{' '}
                          <span className="text-xs font-semibold text-vermilion-500">({w.hiragana})</span>
                        </div>
                        <div className="text-sm font-bold">{w.meaning}</div>
                      </div>
                      <AudioButton text={w.hiragana} size="sm" />
                    </div>
                    <div className="text-xs p-2.5 rounded-xl bg-washi-50 dark:bg-ink-900 space-y-0.5">
                      <div className="font-jp font-semibold">{w.example.kanji}</div>
                      <div className="opacity-75">{w.example.cantonese}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TENSE & GRAMMAR LEARN — FULL STEP-BY-STEP TRANSFORMATION GUIDES */}
      {tab === 'tense-learn' && (
        <div key="tab-tense" className="space-y-5 animate-tab-in">
          {selectedChapter.newForms.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-vermilion-500">
                <Sparkles size={16} />
                {selectedChapter.order < 4
                  ? '本課新解鎖時態・詳細變形步驟教學（五段／一段／不規則動詞）'
                  : '本課新解鎖時態・詳細變形步驟教學（五段／一段／不規則／形容詞）'}
              </div>
              {selectedChapter.newForms.map((f) => (
                <TenseGuideCard key={f} formKey={f} chapterOrder={selectedChapter.order} />
              ))}
            </div>
          )}

          {cumulativePool &&
            cumulativePool.allAllowedForms.filter((f) => !selectedChapter.newForms.includes(f))
              .length > 0 && (
              <div className="space-y-3">
                <button
                  onClick={() => setShowPrevTenseGuides((v) => !v)}
                  className="w-full py-3 px-4 rounded-2xl border border-dashed border-indigojp-500/50 bg-indigojp-500/5 hover:bg-indigojp-500/10 text-xs font-bold text-indigojp-700 dark:text-indigo-200 flex items-center justify-between"
                >
                  <span>
                    📚 重溫前面第 1–{selectedChapter.order - 1} 課學過嘅時態變形規則（
                    {
                      cumulativePool.allAllowedForms.filter(
                        (f) => !selectedChapter.newForms.includes(f)
                      ).length
                    }{' '}
                    種）
                  </span>
                  <span>{showPrevTenseGuides ? '▲ 收起' : '▼ 展開詳解'}</span>
                </button>

                {showPrevTenseGuides && (
                  <div className="space-y-4 animate-pop">
                    {cumulativePool.allAllowedForms
                      .filter((f) => !selectedChapter.newForms.includes(f))
                      .map((f) => (
                        <TenseGuideCard
                          key={`prev-${f}`}
                          formKey={f}
                          compact
                          chapterOrder={selectedChapter.order}
                        />
                      ))}
                  </div>
                )}
              </div>
            )}

          {selectedChapter.grammarPoints.map((gp) => (
            <div key={gp.id} className="stationery-card p-6 space-y-4">
              <h3 className="text-lg font-display font-bold">{gp.title}</h3>
              <div className="px-3 py-2 rounded-xl bg-indigojp-500/10 text-indigojp-700 dark:text-indigo-300 font-jp text-xs font-bold">
                {gp.pattern}
              </div>
              <p className="text-sm opacity-90">{gp.explanation}</p>
              <GrammarSentenceAnimator grammarPoint={gp} />
              <div className="space-y-2">
                {gp.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-jp font-bold text-sm">{ex.kanji}</div>
                      <div className="font-jp text-xs text-vermilion-500">{ex.hiragana}</div>
                      <div className="text-xs opacity-80">{ex.cantonese}</div>
                    </div>
                    <AudioButton text={ex.kanji} size="sm" />
                  </div>
                ))}
              </div>
              {gp.pitfall && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs flex items-start gap-2 text-amber-800 dark:text-amber-300">
                  <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                  <span>
                    <strong>小心中伏位：</strong>
                    {gp.pitfall}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: 5 REAL LEARNING ARCADE GAMES — LARGE THEATER STAGE */}
      {tab === 'arcade' && (
        <div
          className={
            theaterFullscreen
              ? 'fixed inset-0 z-50 bg-washi-50 dark:bg-ink-900 p-4 md:p-6 overflow-y-auto flex flex-col gap-4'
              : 'space-y-4 animate-tab-in'
          }
        >
          <div className="stationery-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span>範圍：</span>
              {([
                { id: 'vocab', label: '只練詞彙' },
                { id: 'tense', label: '只練時態與文法' },
                { id: 'mixed', label: '🔀 隨機混合' },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setPracticeFocus(f.id)}
                  className={`px-3 py-1.5 rounded-xl border ${
                    practiceFocus === f.id
                      ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                      : 'border-washi-200 dark:border-ink-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
              {([
                { id: 'mixture', label: '🌀 全能混合特訓' },
                { id: 'word-drop', label: '👾 太空防衛戰' },
                { id: 'speed-match', label: '🔗 閃電連線配對' },
                { id: 'tile', label: '🧩 詞塊砌圖' },
                { id: 'audio-sniper', label: '🎧 聽力狙擊手' },
                { id: 'handwriting', label: '✍️ 獨立手寫練習' },
              ] as const).map((g) => (
                <button
                  key={g.id}
                  onClick={() => setArcadeKind(g.id)}
                  className={`px-3 py-1.5 rounded-xl ${
                    arcadeKind === g.id
                      ? 'bg-vermilion-500 text-white shadow-sm'
                      : 'bg-washi-100 dark:bg-ink-900 hover:bg-washi-200 dark:hover:bg-ink-700'
                  }`}
                >
                  {g.label}
                </button>
              ))}

              <button
                onClick={() => setTheaterFullscreen((f) => !f)}
                title="切換全螢幕大舞台"
                className="ml-1 px-3 py-1.5 rounded-xl border border-indigojp-500/50 text-indigojp-600 dark:text-indigo-300 hover:bg-indigojp-500/10 inline-flex items-center gap-1"
              >
                {theaterFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                {theaterFullscreen ? '退出全螢幕' : '全螢幕'}
              </button>
            </div>
          </div>

          <div className="flex-1 w-full">
            {arcadeKind === 'mixture' && (
              <MixturePracticeGame chapterOrder={selectedChapter.order} focus={practiceFocus} />
            )}
            {arcadeKind === 'word-drop' && (
              <WordDropGame chapterOrder={selectedChapter.order} focus={practiceFocus} />
            )}
            {arcadeKind === 'speed-match' && (
              <SpeedMatchGame chapterOrder={selectedChapter.order} focus={practiceFocus} />
            )}
            {arcadeKind === 'tile' && (
              <TileBuilderGame chapterOrder={selectedChapter.order} focus={practiceFocus} />
            )}
            {arcadeKind === 'audio-sniper' && (
              <AudioSniperGame chapterOrder={selectedChapter.order} focus={practiceFocus} />
            )}
            {arcadeKind === 'handwriting' && (
              <HandwritingGame chapterOrder={selectedChapter.order} focus={practiceFocus} />
            )}
          </div>
        </div>
      )}

      {/* TAB 4: STRICT ALL-TESTS-PASSED GATEKEEPING */}
      {tab === 'test' && (
        <div key="tab-test" className="space-y-4 animate-tab-in">
          <div className="stationery-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
            <div className="space-y-1">
              <div>
                🔓 解鎖第 {Math.min(24, selectedChapter.order + 1)} 課條件：必須通過本課
                {selectedChapter.isVocabOnly ? '全部 2 項測驗（詞彙試 ＋ Boss戰）' : '全部 3 項測驗（詞彙試 ＋ 時態試 ＋ Boss戰）'}！
              </div>
              <div className="text-[11px] font-medium opacity-75">
                🏅 印章評級：0 錯 <strong>A+</strong> ｜ 錯 1–2 題 <strong>A</strong> ｜ 錯 3 題 <strong>B</strong> ｜ 錯 4 題+過關 <strong>C</strong> ｜ 用晒心心 <strong>F</strong>（單元總評＝各科平均）
              </div>
            </div>
            <div className="flex items-center gap-3">
              {unitOverallGrade && (
                <GradeStamp grade={unitOverallGrade} size="sm" caption="總評" />
              )}
              <span className={allTestsDone ? 'text-matcha-600 dark:text-matcha-500' : 'text-vermilion-500'}>
                {allTestsDone ? '✅ 已達標！下一課已解鎖' : '未全部通過'}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Test 1: Vocab Test */}
            <div className={`relative overflow-hidden stationery-card p-6 space-y-3 flex flex-col justify-between ${passed.vocab ? 'border-matcha-500/50' : ''}`}>
              <GradeStamp
                grade={
                  chapterGrades?.vocab ??
                  (getSavedChapterTest(selectedChapter.id, 'vocab')?.idx ? 'WIP' : 'PENDING')
                }
                variant="overlay"
                size="lg"
              />
              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-black">
                  <span className="text-emerald-600 dark:text-emerald-400">必考項目 1</span>
                  {passed.vocab && <span className="text-matcha-600 dark:text-matcha-500">✓ 已通過</span>}
                </div>
                <h3 className="text-lg font-display font-bold">
                  📖 詞彙專項測驗（全課 {chapterVocabOnly.length} 詞）
                </h3>
                <p className="text-xs opacity-80">
                  100% 覆蓋本課全部 {chapterVocabOnly.length} 個新詞（隨機順序零重複），混合漢字讀音、聽力同打字！
                </p>
              </div>
              <button
                onClick={() => requestStartTest(selectedChapter, 'vocab', 'vocab', false)}
                className="relative z-10 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-1.5"
              >
                <Swords size={15} />{' '}
                {getSavedChapterTest(selectedChapter.id, 'vocab')?.idx
                  ? `繼續 / 重開詞彙試 (${getSavedChapterTest(selectedChapter.id, 'vocab')!.idx}/${getSavedChapterTest(selectedChapter.id, 'vocab')!.questions.length})`
                  : passed.vocab
                  ? '重考詞彙試（挑戰更高印章）'
                  : '開始詞彙測驗'}
              </button>
            </div>

            {/* Test 2: Tense Test (Hidden for Vocab-Only breather units) */}
            {!selectedChapter.isVocabOnly && (
              <div className={`relative overflow-hidden stationery-card p-6 space-y-3 flex flex-col justify-between ${passed.tense ? 'border-matcha-500/50' : ''}`}>
                <GradeStamp
                  grade={
                    chapterGrades?.tense ??
                    (getSavedChapterTest(selectedChapter.id, 'tense')?.idx ? 'WIP' : 'PENDING')
                  }
                  variant="overlay"
                  size="lg"
                />
                <div className="relative z-10 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-black">
                    <span className="text-indigojp-600 dark:text-indigo-400">必考項目 2</span>
                    {passed.tense && <span className="text-matcha-600 dark:text-matcha-500">✓ 已通過</span>}
                  </div>
                  <h3 className="text-lg font-display font-bold">
                    ⚡ 時態與文法專項測驗（{tenseTestPlan?.totalQuestions ?? 24} 回合）
                  </h3>
                  <p className="text-xs opacity-80">
                    100% 覆蓋本課全部 <strong>{tenseTestPlan?.conceptLabels.length ?? 4} 個概念</strong>（每個概念最少 6 題，全部隨機打亂）：
                    {tenseTestPlan && tenseTestPlan.conceptLabels.length > 0
                      ? ` ${tenseTestPlan.conceptLabels.join('、')}`
                      : ' 隨機配對已學時態與文法！'}
                  </p>
                </div>
                <button
                  onClick={() => requestStartTest(selectedChapter, 'tense', 'tense', false)}
                  className="relative z-10 w-full py-2.5 rounded-xl bg-indigojp-500 hover:bg-indigojp-600 text-white font-bold text-sm flex items-center justify-center gap-1.5"
                >
                  <Swords size={15} />{' '}
                  {getSavedChapterTest(selectedChapter.id, 'tense')?.idx
                    ? `繼續 / 重開時態試 (${getSavedChapterTest(selectedChapter.id, 'tense')!.idx}/${getSavedChapterTest(selectedChapter.id, 'tense')!.questions.length})`
                    : passed.tense
                    ? '重考時態試（挑戰更高印章）'
                    : '開始時態測驗'}
                </button>
              </div>
            )}

            {/* Test 3: Boss Battle */}
            <div className={`relative overflow-hidden stationery-card p-6 space-y-3 flex flex-col justify-between border-2 ${passed.boss ? 'border-matcha-500/50' : 'border-vermilion-500/40'}`}>
              <GradeStamp
                grade={
                  chapterGrades?.boss ??
                  (getSavedChapterTest(selectedChapter.id, 'boss')?.idx ? 'WIP' : 'PENDING')
                }
                variant="overlay"
                size="lg"
              />
              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-black">
                  <span className="text-vermilion-500">必考項目 {selectedChapter.isVocabOnly ? '2' : '3'}</span>
                  {passed.boss && <span className="text-matcha-600 dark:text-matcha-500">✓ 已擊敗</span>}
                </div>
                <h3 className="text-lg font-display font-bold">
                  {selectedChapter.bossEmoji} 綜合 Boss 戰：{selectedChapter.bossName}（24 回合）
                </h3>
                <p className="text-xs opacity-80">
                  24 回合隨機混合所有已學詞彙＋時態，3 連擊發動奧義！連同上述分科試全部通過即自動解鎖下一課！
                </p>
              </div>
              <button
                onClick={() =>
                  requestStartTest(
                    selectedChapter,
                    'boss',
                    selectedChapter.isVocabOnly ? 'vocab' : 'mixed',
                    false
                  )
                }
                className="relative z-10 w-full py-3 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm shadow-arcade flex items-center justify-center gap-1.5"
              >
                <Crown size={16} />{' '}
                {getSavedChapterTest(selectedChapter.id, 'boss')?.idx
                  ? `繼續 / 重開 Boss 戰 (${getSavedChapterTest(selectedChapter.id, 'boss')!.idx}/${getSavedChapterTest(selectedChapter.id, 'boss')!.questions.length})`
                  : passed.boss
                  ? '再戰章節 Boss（挑戰更高印章）'
                  : '挑戰章節 Boss'}
              </button>
            </div>

            {/* Optional AI Bonus Challenge (Independent Stamp, Does NOT Affect Boss or Unit Average) */}
            <div className={`relative overflow-hidden stationery-card p-6 space-y-3 flex flex-col justify-between ${passed.ai ? 'border-purple-500/50' : ''}`}>
              <GradeStamp
                grade={
                  chapterGrades?.ai ??
                  (getSavedChapterTest(selectedChapter.id, 'ai')?.idx ? 'WIP' : 'PENDING')
                }
                variant="overlay"
                styleVariant="ai"
                size="lg"
              />
              <div className="relative z-10 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-black">
                  <span className="text-purple-600 dark:text-purple-400">可選進階挑戰（獨立印章）</span>
                  {passed.ai && <span className="text-purple-600 dark:text-purple-300">✓ 已完成</span>}
                </div>
                <h3 className="text-lg font-display font-bold flex items-center gap-1.5">
                  <Wand2 size={18} className="text-purple-500" /> AI 即時情景出題（10 題）
                </h3>
                <p className="text-xs opacity-80">
                  由 AI 老師根據你第 1–{selectedChapter.order} 課已學詞彙、文法同時態即時生成 10 條全新情景題！獨立蓋印加分，唔影響主線 Boss 或單元總評。
                </p>
                {aiError && <div className="text-[11px] text-rose-500 font-semibold">{aiError}</div>}
              </div>
              <button
                onClick={launchGeminiChallenge}
                disabled={aiLoading}
                className="relative z-10 w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm disabled:opacity-50"
              >
                {aiLoading
                  ? 'AI 出題緊（生成 10 條新題）...'
                  : passed.ai
                  ? '✨ 再玩 AI 情景挑戰（挑戰更高印章）'
                  : '✨ 用 AI 即時生成 10 題新戰局'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Continue / Restart Saved Test Modal */}
      {resumePrompt && (
        <div className="fixed inset-0 z-50 bg-ink-900/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="stationery-card max-w-md w-full p-6 space-y-4 animate-pop">
            <h3 className="text-lg font-display font-bold">
              📌 發現未完成嘅測驗紀錄！
            </h3>
            <p className="text-sm opacity-85">
              你上次喺 <strong>第 {resumePrompt.chapter.order} 課</strong> 做到第{' '}
              <strong>
                {resumePrompt.snapshot.idx} / {resumePrompt.snapshot.questions.length} 回合
              </strong>
              （答啱 {resumePrompt.snapshot.correctCount} 題 · 剩餘血量{' '}
              {resumePrompt.snapshot.playerHp} 滴）。請問想繼續上次進度，定係重新開始？
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                onClick={() => {
                  const p = resumePrompt;
                  setResumePrompt(null);
                  setSelectedChapter(p.chapter);
                  setActiveBattle({
                    testKind: p.testKind,
                    focus: p.focus,
                    isPlacementSkip: p.isPlacementSkip,
                    resumeSnapshot: p.snapshot,
                  });
                  pushPathStep(p.chapter.id, 'test', true, false);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm shadow-arcade"
              >
                ▶ 繼續上次進度
              </button>
              <button
                onClick={() => {
                  const p = resumePrompt;
                  clearSavedChapterTest(p.chapter.id, p.testKind);
                  setResumePrompt(null);
                  setSelectedChapter(p.chapter);
                  setActiveBattle({
                    testKind: p.testKind,
                    focus: p.focus,
                    isPlacementSkip: p.isPlacementSkip,
                    resumeSnapshot: null,
                  });
                  pushPathStep(p.chapter.id, 'test', true, false);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl border border-washi-300 dark:border-ink-700 font-bold text-sm hover:border-vermilion-500"
              >
                ↻ 重新開始
              </button>
            </div>
            <button
              onClick={() => setResumePrompt(null)}
              className="w-full py-1.5 text-xs font-bold opacity-60 hover:opacity-100"
            >
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

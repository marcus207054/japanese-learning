import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  GraduationCap,
  Headphones,
  Play,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { JLPT_MOCK_SETS } from '../data';
import { JLPTAttemptResult, JLPTMockSet, JLPTQuestion } from '../types';
import { useApp } from '../context/AppContext';
import { speakDialogue, stopSpeaking } from '../utils/speech';
import {
  clearSavedJLPTExam,
  getSavedJLPTExam,
  SavedJLPTExam,
  saveJLPTExamSnapshot,
} from '../utils/testSaveStore';

type ExamSection = 'vocab' | 'grammar' | 'listening';

const SECTION_LABELS: Record<ExamSection, { title: string; jp: string }> = {
  vocab: { title: '第一節：言語知識（文字・語彙）', jp: '言語知識（文字・語彙）' },
  grammar: { title: '第二節：言語知識（文法）・讀解', jp: '言語知識（文法）・読解' },
  listening: { title: '第三節：聽解', jp: '聴解' },
};

const SECTION_ORDER: ExamSection[] = ['vocab', 'grammar', 'listening'];

export const JLPTCenter: React.FC = () => {
  const { progress, saveJLPTAttempt, addMistake } = useApp();

  const [activeSet, setActiveSet] = useState<JLPTMockSet | null>(null);
  const [section, setSection] = useState<ExamSection>('vocab');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [replaysUsed, setReplaysUsed] = useState<Record<string, number>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [finishedResult, setFinishedResult] = useState<JLPTAttemptResult | null>(null);
  const [resumePrompt, setResumePrompt] = useState<{ set: JLPTMockSet; saved: SavedJLPTExam } | null>(null);

  const sectionQuestions = useMemo(() => {
    if (!activeSet) return [];
    return activeSet.questions.filter((q) => q.section === section);
  }, [activeSet, section]);

  const answeredInSection = useMemo(
    () => sectionQuestions.filter((q) => answers[q.id] !== undefined).length,
    [sectionQuestions, answers]
  );

  useEffect(() => {
    if (!activeSet || finishedResult) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          handleNextSectionOrFinish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSet, section, finishedResult]);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const st = e.state as { view?: string; jlptExamId?: string } | null;
      if (st?.view === 'jlpt' && !st.jlptExamId) {
        stopSpeaking();
        setActiveSet(null);
        setFinishedResult(null);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      stopSpeaking();
    };
  }, [section, activeSet]);

  // Auto-save JLPT exam progress while active; clear when finished
  useEffect(() => {
    if (!activeSet) return;
    if (finishedResult) {
      clearSavedJLPTExam(activeSet.id);
      return;
    }
    saveJLPTExamSnapshot({
      mockSetId: activeSet.id,
      section,
      secondsLeft,
      answers,
      replaysUsed,
      savedAt: Date.now(),
    });
  }, [activeSet, finishedResult, section, secondsLeft, answers, replaysUsed]);

  const startExam = (set: JLPTMockSet, resume?: SavedJLPTExam | null, forceRestart = false) => {
    if (!forceRestart && !resume) {
      const saved = getSavedJLPTExam(set.id);
      if (saved && Object.keys(saved.answers).length > 0) {
        setResumePrompt({ set, saved });
        return;
      }
    }
    stopSpeaking();
    window.history.pushState({ view: 'jlpt', jlptExamId: set.id }, '');
    setActiveSet(set);
    if (resume) {
      setSection(resume.section);
      setSecondsLeft(resume.secondsLeft);
      setAnswers(resume.answers);
      setReplaysUsed(resume.replaysUsed);
    } else {
      clearSavedJLPTExam(set.id);
      setSection('vocab');
      setSecondsLeft(set.sectionTimeMinutes.vocab * 60);
      setAnswers({});
      setReplaysUsed({});
    }
    setPlayingId(null);
    setFinishedResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextSectionOrFinish = () => {
    if (!activeSet) return;
    stopSpeaking();
    setPlayingId(null);

    const idx = SECTION_ORDER.indexOf(section);
    if (idx < SECTION_ORDER.length - 1) {
      const nextSec = SECTION_ORDER[idx + 1];
      setSection(nextSec);
      setSecondsLeft(activeSet.sectionTimeMinutes[nextSec] * 60);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const sectionScores = {
      vocab: { correct: 0, total: 0 },
      grammar: { correct: 0, total: 0 },
      listening: { correct: 0, total: 0 },
    };

    let totalCorrect = 0;
    for (const q of activeSet.questions) {
      sectionScores[q.section].total += 1;
      const picked = answers[q.id];
      if (picked === q.answerIndex) {
        sectionScores[q.section].correct += 1;
        totalCorrect += 1;
      } else {
        addMistake({
          id: `jlpt-${q.id}`,
          kind: q.section === 'vocab' ? 'vocab' : 'grammar',
          prompt: `[${activeSet.level}模擬試 · ${q.mondai}] ${q.prompt}`,
          expected: q.choices[q.answerIndex],
          lastUserAnswer: picked !== undefined ? q.choices[picked] : '（未作答）',
          reason: q.explanation,
        });
      }
    }

    const total = activeSet.questions.length;
    const percent = Math.round((totalCorrect / total) * 100);
    const result: JLPTAttemptResult = {
      id: `attempt-${Date.now()}`,
      mockSetId: activeSet.id,
      level: activeSet.level,
      completedAt: Date.now(),
      totalQuestions: total,
      correctCount: totalCorrect,
      percent,
      passed: percent >= activeSet.passScorePercent,
      sectionScores,
      answers,
    };

    saveJLPTAttempt(result);
    setFinishedResult(result);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const playListeningQuestion = (q: JLPTQuestion) => {
    const used = replaysUsed[q.id] ?? 0;
    if (used >= 2 || !q.audioScript) return;
    setReplaysUsed((prev) => ({ ...prev, [q.id]: used + 1 }));
    setPlayingId(q.id);
    const lines = [
      ...q.audioScript.split('|').map((s) => s.trim()),
      ...(q.audioQuestion ? [q.audioQuestion] : []),
    ];
    speakDialogue(lines, progress.preferences.speechRate, () => {
      setPlayingId(null);
    });
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!activeSet) {
    return (
      <div className="space-y-6 animate-pop">
        <div className="stationery-card p-6">
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <GraduationCap className="text-indigojp-500" size={26} />
            JLPT 官方規格模擬考場
          </h1>
          <p className="text-sm text-ink-700/80 dark:text-washi-300/80 mt-1">
            完全跟足真實 JLPT N5（全 89 題）及 JLPT N4（全 98 題）嘅考試題型、題量、問題編號（問題1〜問題6）同限時設定，包括 ★ 句子排序、長短文讀解、情報檢索同 Web Speech 聽解對話！
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {JLPT_MOCK_SETS.map((set) => {
            const vocabCount = set.questions.filter((q) => q.section === 'vocab').length;
            const grammarCount = set.questions.filter((q) => q.section === 'grammar').length;
            const listenCount = set.questions.filter((q) => q.section === 'listening').length;
            const best = progress.jlptHistory
              .filter((h) => h.mockSetId === set.id)
              .reduce((max, h) => Math.max(max, h.percent), -1);

            return (
              <div key={set.id} className="stationery-card p-6 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-black px-3 py-1 rounded-full ${
                        set.level === 'N5'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                      }`}
                    >
                      JLPT {set.level} 完整本番規格（{set.questions.length} 題）
                    </span>
                    {best >= 0 && (
                      <span className="text-xs font-bold text-indigojp-600 dark:text-indigo-300">
                        最高分：{best}%
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-display font-bold">{set.title}</h2>
                  <div className="text-xs font-jp font-semibold text-vermilion-500">
                    {set.jpTitle}
                  </div>
                  <p className="text-xs opacity-80">{set.description}</p>

                  <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] font-bold">
                    <div className="p-2.5 rounded-xl bg-washi-100 dark:bg-ink-900">
                      <div>文字・語彙</div>
                      <div className="text-sm text-vermilion-500 mt-0.5">{vocabCount} 題</div>
                      <div className="opacity-60">{set.sectionTimeMinutes.vocab} 分鐘</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-washi-100 dark:bg-ink-900">
                      <div>文法・讀解</div>
                      <div className="text-sm text-indigojp-500 mt-0.5">{grammarCount} 題</div>
                      <div className="opacity-60">{set.sectionTimeMinutes.grammar} 分鐘</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-washi-100 dark:bg-ink-900">
                      <div>聽解</div>
                      <div className="text-sm text-matcha-600 mt-0.5">{listenCount} 題</div>
                      <div className="opacity-60">{set.sectionTimeMinutes.listening} 分鐘</div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => startExam(set)}
                  className="w-full py-3 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-arcade"
                >
                  <Play size={16} />{' '}
                  {getSavedJLPTExam(set.id)
                    ? `繼續 / 重開 ${set.level} 模擬試（已答 ${Object.keys(getSavedJLPTExam(set.id)!.answers).length} 題）`
                    : `開始 ${set.level} 正式限時考試（合格線：${set.passScorePercent}%）`}
                </button>
              </div>
            );
          })}
        </div>

        {progress.jlptHistory.length > 0 && (
          <div className="stationery-card p-6 space-y-3">
            <h3 className="font-display font-bold text-base flex items-center gap-2">
              <Award size={18} className="text-amber-500" />
              過往模擬試成績紀錄
            </h3>
            <div className="divide-y divide-washi-200 dark:divide-ink-700 text-sm">
              {progress.jlptHistory.slice(0, 6).map((h) => (
                <div key={h.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-xs px-2 py-0.5 rounded bg-washi-100 dark:bg-ink-900">
                      {h.level}
                    </span>
                    <span className="font-bold">
                      {h.correctCount}/{h.totalQuestions}（{h.percent}%）
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        h.passed
                          ? 'bg-matcha-500/15 text-matcha-600 dark:text-matcha-500'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {h.passed ? '合格' : '仲要加油'}
                    </span>
                  </div>
                  <div className="text-xs opacity-65">
                    {new Date(h.completedAt).toLocaleDateString()} · 語彙{' '}
                    {h.sectionScores.vocab.correct}/{h.sectionScores.vocab.total} · 文法讀解{' '}
                    {h.sectionScores.grammar.correct}/{h.sectionScores.grammar.total} · 聽解{' '}
                    {h.sectionScores.listening.correct}/{h.sectionScores.listening.total}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {resumePrompt && (
          <div className="fixed inset-0 z-50 bg-ink-900/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="stationery-card max-w-md w-full p-6 space-y-4 animate-pop">
              <h3 className="text-lg font-display font-bold">
                📌 發現未完成嘅 JLPT {resumePrompt.set.level} 模擬試！
              </h3>
              <p className="text-sm opacity-85">
                上次已作答 <strong>{Object.keys(resumePrompt.saved.answers).length} 題</strong>
                （進度：{SECTION_LABELS[resumePrompt.saved.section].title} · 剩餘時間{' '}
                {formatTime(resumePrompt.saved.secondsLeft)}）。想繼續定係重新考過？
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={() => {
                    const p = resumePrompt;
                    setResumePrompt(null);
                    startExam(p.set, p.saved, false);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-vermilion-500 text-white font-bold text-sm shadow-arcade"
                >
                  ▶ 繼續上次考試
                </button>
                <button
                  onClick={() => {
                    const p = resumePrompt;
                    setResumePrompt(null);
                    startExam(p.set, null, true);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-washi-300 dark:border-ink-700 font-bold text-sm"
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

  if (finishedResult) {
    return (
      <div className="space-y-6 animate-pop max-w-4xl mx-auto">
        <div className="stationery-card p-6 md:p-8 text-center space-y-4">
          <div className="text-5xl">{finishedResult.passed ? '🎉' : '📚'}</div>
          <div
            className={`inline-block px-4 py-1 rounded-full text-xs font-black tracking-wider ${
              finishedResult.passed
                ? 'bg-matcha-500/15 text-matcha-600 dark:text-matcha-500'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
            }`}
          >
            {finishedResult.passed
              ? `恭喜！JLPT ${activeSet.level} 模擬試合格！（+200 XP）`
              : `未達 ${activeSet.passScorePercent}% 合格線（+80 XP，錯題已入錯題庫）`}
          </div>
          <h1 className="text-3xl font-display font-bold">
            {finishedResult.percent}%（{finishedResult.correctCount} / {finishedResult.totalQuestions} 題）
          </h1>

          <div className="grid sm:grid-cols-3 gap-3 max-w-2xl mx-auto pt-2">
            {SECTION_ORDER.map((sec) => {
              const s = finishedResult.sectionScores[sec];
              const pct = Math.round((s.correct / Math.max(1, s.total)) * 100);
              return (
                <div key={sec} className="p-4 rounded-2xl bg-washi-100 dark:bg-ink-900">
                  <div className="text-xs font-bold opacity-70">{SECTION_LABELS[sec].title}</div>
                  <div className="text-2xl font-display font-bold mt-1">{pct}%</div>
                  <div className="text-xs opacity-70">
                    答啱 {s.correct} / {s.total} 題
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <button
              onClick={() => startExam(activeSet)}
              className="px-5 py-2.5 rounded-xl border border-washi-200 dark:border-ink-700 font-bold text-sm flex items-center gap-1.5"
            >
              <RotateCcw size={15} /> 重考一次
            </button>
            <button
              onClick={() => setActiveSet(null)}
              className="px-5 py-2.5 rounded-xl bg-vermilion-500 text-white font-bold text-sm shadow-arcade"
            >
              返回模擬考場
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-display font-bold">全卷詳解與聽解原文對照</h2>
          {activeSet.questions.map((q, idx) => {
            const picked = finishedResult.answers[q.id];
            const isCorrect = picked === q.answerIndex;
            return (
              <div
                key={q.id}
                className={`stationery-card p-5 space-y-2 border-l-4 ${
                  isCorrect ? 'border-l-matcha-500' : 'border-l-rose-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="opacity-65">
                    第 {idx + 1} 題 · {q.mondai}
                  </span>
                  {isCorrect ? (
                    <span className="text-matcha-600 dark:text-matcha-500 flex items-center gap-1">
                      <CheckCircle2 size={14} /> 答啱
                    </span>
                  ) : (
                    <span className="text-rose-500 flex items-center gap-1">
                      <XCircle size={14} /> 答錯（已加入錯題庫）
                    </span>
                  )}
                </div>

                {q.starTemplate && (
                  <div className="font-jp font-bold text-sm bg-washi-100 dark:bg-ink-900 p-2.5 rounded-xl">
                    {q.starTemplate}
                  </div>
                )}
                {q.audioScript && (
                  <div className="font-jp text-xs bg-indigojp-500/10 p-3 rounded-xl space-y-1">
                    <div className="font-bold text-indigojp-600 dark:text-indigo-300">
                      聽解原文稿：
                    </div>
                    {q.audioScript.split('|').map((line, i) => (
                      <div key={i}>• {line.trim()}</div>
                    ))}
                  </div>
                )}

                <div className="font-bold text-sm font-jp">{q.prompt}</div>
                <div className="text-xs space-y-1">
                  <div>
                    <span className="opacity-70">你嘅答案：</span>
                    <span className={isCorrect ? 'text-matcha-600 font-bold' : 'text-rose-500 font-bold'}>
                      {picked !== undefined ? q.choices[picked] : '（未作答）'}
                    </span>
                  </div>
                  {!isCorrect && (
                    <div>
                      <span className="opacity-70">正確答案：</span>
                      <span className="text-matcha-600 dark:text-matcha-500 font-bold">
                        {q.choices[q.answerIndex]}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-xs opacity-90 bg-washi-50 dark:bg-ink-900 p-3 rounded-xl">
                  <strong>廣東話解說：</strong>
                  {q.explanation}
                </p>
              </div>
            );
          })}
        </div>
        {resumePrompt && (
          <div className="fixed inset-0 z-50 bg-ink-900/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="stationery-card max-w-md w-full p-6 space-y-4 animate-pop">
              <h3 className="text-lg font-display font-bold">
                📌 發現未完成嘅 JLPT {resumePrompt.set.level} 模擬試！
              </h3>
              <p className="text-sm opacity-85">
                上次已作答 <strong>{Object.keys(resumePrompt.saved.answers).length} 題</strong>
                （進度：{SECTION_LABELS[resumePrompt.saved.section].title} · 剩餘時間{' '}
                {formatTime(resumePrompt.saved.secondsLeft)}）。想繼續定係重新考過？
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={() => {
                    const p = resumePrompt;
                    setResumePrompt(null);
                    startExam(p.set, p.saved, false);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-vermilion-500 text-white font-bold text-sm shadow-arcade"
                >
                  ▶ 繼續上次考試
                </button>
                <button
                  onClick={() => {
                    const p = resumePrompt;
                    setResumePrompt(null);
                    startExam(p.set, null, true);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-washi-300 dark:border-ink-700 font-bold text-sm"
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

  return (
    <div className="space-y-6 animate-pop max-w-3xl mx-auto">
      {/* Sticky Exam HUD */}
      <div className="stationery-card p-4 flex flex-wrap items-center justify-between gap-3 sticky top-20 z-20">
        <div>
          <div className="text-xs font-black text-vermilion-500">
            JLPT {activeSet.level} · {SECTION_LABELS[section].title}
          </div>
          <div className="text-xs opacity-70">
            本節已作答：{answeredInSection} / {sectionQuestions.length} 題
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`px-3 py-1.5 rounded-xl font-mono text-sm font-bold flex items-center gap-1.5 ${
              secondsLeft <= 120
                ? 'bg-rose-500/15 text-rose-600 animate-pulse'
                : 'bg-washi-100 dark:bg-ink-900'
            }`}
          >
            <Clock size={15} /> {formatTime(secondsLeft)}
          </div>
          <button
            onClick={() => {
              stopSpeaking();
              setActiveSet(null);
            }}
            className="text-xs font-bold opacity-65 hover:opacity-100"
          >
            離開考場
          </button>
        </div>
      </div>

      {/* Section Questions grouped with Mondai headers */}
      <div className="space-y-5">
        {sectionQuestions.map((q, idx) => {
          const prevMondai = idx > 0 ? sectionQuestions[idx - 1].mondai : null;
          const showMondaiBanner = q.mondai !== prevMondai;
          const usedReplays = replaysUsed[q.id] ?? 0;

          return (
            <React.Fragment key={q.id}>
              {showMondaiBanner && (
                <div className="px-4 py-2 rounded-xl bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 font-jp font-bold text-sm">
                  {q.mondai}
                </div>
              )}

              <div className="stationery-card p-6 space-y-4">
                <div className="flex items-center justify-between text-xs font-bold opacity-65">
                  <span>
                    第 {idx + 1} / {sectionQuestions.length} 題
                  </span>
                  <span>{q.mondai}</span>
                </div>

                {q.passage && (
                  <div className="p-4 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 font-jp text-sm leading-relaxed whitespace-pre-line">
                    {q.passage}
                  </div>
                )}

                {q.starTemplate && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 font-jp text-base font-bold text-center">
                    {q.starTemplate}
                  </div>
                )}

                {q.section === 'listening' && (
                  <div className="p-4 rounded-2xl bg-indigojp-500/10 border border-indigojp-500/30 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigojp-700 dark:text-indigo-200">
                      <Headphones size={18} />
                      <span>聽解錄音（剩餘 {2 - usedReplays} 次重播機會）</span>
                    </div>
                    <button
                      type="button"
                      disabled={usedReplays >= 2 || playingId !== null}
                      onClick={() => playListeningQuestion(q)}
                      className="px-4 py-2 rounded-xl bg-indigojp-500 hover:bg-indigojp-600 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Volume2 size={15} className={playingId === q.id ? 'animate-pulse' : ''} />
                      {playingId === q.id ? '播放緊對話...' : '播放錄音'}
                    </button>
                  </div>
                )}

                <div className="font-bold text-base font-jp">{q.prompt}</div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.choices.map((c, cIdx) => {
                    const selected = answers[q.id] === cIdx;
                    return (
                      <button
                        key={cIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: cIdx }))}
                        className={`p-3.5 rounded-xl border-2 text-left text-sm font-jp font-semibold transition-all ${
                          selected
                            ? 'border-vermilion-500 bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-500'
                            : 'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-indigojp-500'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <div className="flex justify-end pb-8">
        <button
          onClick={handleNextSectionOrFinish}
          className="px-7 py-3.5 rounded-2xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold shadow-arcade"
        >
          {section === 'listening'
            ? '交卷並睇成績報告 →'
            : `完成本節，進入下一節 →`}
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Delete,
  Eraser,
  Eye,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  DynamicQuestion,
  generateChapterQuestions,
  generateSpeedMatchPairs,
  PracticeFocus,
  SpeedMatchPair,
} from '../../utils/questionGenerator';
import { speakJapanese } from '../../utils/speech';
import { useApp } from '../../context/AppContext';

type StepType = 'mcq' | 'match' | 'kana-kb' | 'write';

interface MixtureStep {
  uid: string;
  stepType: StepType;
  question?: DynamicQuestion;
  matchPairs?: SpeedMatchPair[];
  isRetry?: boolean;
}

const KANA_DECOY_POOL =
  'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだでどばびぶべぼぱぴぷぺぽっゃゅょ'.split(
    ''
  );

function buildKanaKeyboard(answer: string): string[] {
  const chars = Array.from(answer);
  const keySet = new Set(chars);
  const target = Math.max(12, Math.ceil(keySet.size / 4) * 4);
  let guard = 0;
  while (keySet.size < target && guard++ < 300) {
    const pick = KANA_DECOY_POOL[Math.floor(Math.random() * KANA_DECOY_POOL.length)];
    keySet.add(pick);
  }
  return Array.from(keySet).sort(() => Math.random() - 0.5);
}

interface MixturePracticeGameProps {
  chapterOrder: number;
  focus: PracticeFocus;
}

/**
 * 🌀 全能混合特訓模式（參考經典四合一練習流）
 * 自動輪換 4 種高效練習：四選一 MCQ ＋ 左右對齊配對 ＋ 假名鍵盤拼字（帶 💡 逐字紅綠提示）＋ ✍️ 米字格手寫畫布（帶描紅提示）！
 * 答錯嘅題目會自動喺 2 題後重新出現（Retry Queue），直到真正記熟為止！
 */
export const MixturePracticeGame: React.FC<MixturePracticeGameProps> = ({
  chapterOrder,
  focus,
}) => {
  const { progress, addXp, recordSRSReview, addMistake } = useApp();
  const [seed, setSeed] = useState(0);

  const initialQueue = useMemo<MixtureStep[]>(() => {
    const choiceQs = generateChapterQuestions({
      chapterOrder,
      focus,
      count: 6,
      forGame: 'rpg',
      includePrevious: true,
      allowListening: progress.preferences.includeListening !== false,
    }).filter((q) => q.choices && q.choices.length >= 2);

    const kbQs = generateChapterQuestions({
      chapterOrder,
      focus,
      count: 6,
      forGame: 'typing',
      includePrevious: true,
    });

    const steps: MixtureStep[] = [];
    const maxLen = Math.max(choiceQs.length, kbQs.length);
    for (let i = 0; i < maxLen; i++) {
      if (choiceQs[i]) {
        steps.push({ uid: `mcq-${i}-${seed}`, stepType: 'mcq', question: choiceQs[i] });
      }
      if (kbQs[i]) {
        steps.push({ uid: `kb-${i}-${seed}`, stepType: 'kana-kb', question: kbQs[i] });
      }
      if (i % 2 === 1) {
        steps.push({
          uid: `match-${i}-${seed}`,
          stepType: 'match',
          matchPairs: generateSpeedMatchPairs(chapterOrder, focus, 4),
        });
      }
    }
    return steps.slice(0, 14);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterOrder, focus, seed]);

  const [queue, setQueue] = useState<MixtureStep[]>(initialQueue);
  const [idx, setIdx] = useState(0);
  const [rightCount, setRightCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  // MCQ state
  const [mcqPicked, setMcqPicked] = useState<number | null>(null);
  const [showMcqHint, setShowMcqHint] = useState(false);

  // Match state
  const [matchLeftSel, setMatchLeftSel] = useState<string | null>(null);
  const [matchDone, setMatchDone] = useState<Set<string>>(new Set());
  const [matchWrongFlash, setMatchWrongFlash] = useState<string | null>(null);

  // Kana Keyboard state
  const [kbTyped, setKbTyped] = useState('');
  const [kbHintMode, setKbHintMode] = useState(false);
  const [kbHintedKey, setKbHintedKey] = useState<string | null>(null);
  const [kbSubmitted, setKbSubmitted] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [showKanjiHint, setShowKanjiHint] = useState(false);

  // Handwriting Canvas state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Array<Array<{ x: number; y: number }>>>([]);
  const currentStrokeRef = useRef<Array<{ x: number; y: number }>>([]);
  const drawingRef = useRef(false);
  const [showTraceHint, setShowTraceHint] = useState(false);
  const [writeRevealed, setWriteRevealed] = useState(false);

  // Sync queue when chapter/focus/seed changes
  useEffect(() => {
    setQueue(initialQueue);
    setIdx(0);
    setRightCount(0);
    setWrongCount(0);
    setCombo(0);
    setElapsedSec(0);
    resetStepState();
  }, [initialQueue]);

  const currentStep = queue[idx];
  const finished = idx >= queue.length;

  // Live session timer
  useEffect(() => {
    if (finished) return;
    const t = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [finished]);

  const kanaKeys = useMemo(() => {
    if (currentStep?.stepType !== 'kana-kb' || !currentStep.question) return [];
    return buildKanaKeyboard(currentStep.question.expectedKana);
  }, [currentStep]);

  const matchRightShuffled = useMemo(() => {
    if (currentStep?.stepType !== 'match' || !currentStep.matchPairs) return [];
    return [...currentStep.matchPairs].sort(() => Math.random() - 0.5);
  }, [currentStep]);

  const resetStepState = () => {
    setMcqPicked(null);
    setShowMcqHint(false);
    setMatchLeftSel(null);
    setMatchDone(new Set());
    setMatchWrongFlash(null);
    setKbTyped('');
    setKbHintMode(false);
    setKbHintedKey(null);
    setKbSubmitted('idle');
    setShowKanjiHint(false);
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setShowTraceHint(false);
    setWriteRevealed(false);
  };

  const advance = (requeueCurrent = false) => {
    if (requeueCurrent && currentStep && !currentStep.isRetry) {
      setQueue((prev) => {
        const copy = [...prev];
        const insertAt = Math.min(idx + 3, copy.length);
        copy.splice(insertAt, 0, {
          ...currentStep,
          uid: `${currentStep.uid}-retry-${Date.now()}`,
          isRetry: true,
        });
        return copy;
      });
    }
    setIdx((i) => i + 1);
    resetStepState();
  };

  // ========== CANVAS DRAWING LOGIC ==========
  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || currentStep?.stepType !== 'write' || !currentStep.question) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const target = currentStep.question.expectedKanji || currentStep.question.expectedKana;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const chars = Array.from(target);
    const count = Math.max(1, chars.length);
    const cols = count <= 5 ? count : Math.ceil(count / 2);
    const rows = count <= 5 ? 1 : 2;
    const pad = 16;
    const cellSize = Math.min((W - pad * 2) / cols, (H - pad * 2) / rows);
    const startX = (W - cellSize * cols) / 2;
    const startY = (H - cellSize * rows) / 2;

    ctx.save();
    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = startX + c * cellSize;
      const y = startY + r * cellSize;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.strokeRect(x, y, cellSize, cellSize);

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(x + cellSize / 2, y);
      ctx.lineTo(x + cellSize / 2, y + cellSize);
      ctx.moveTo(x, y + cellSize / 2);
      ctx.lineTo(x + cellSize, y + cellSize / 2);
      ctx.stroke();

      if (showTraceHint) {
        ctx.fillStyle = 'rgba(229, 77, 46, 0.18)';
        ctx.font = `700 ${Math.floor(cellSize * 0.68)}px "Noto Sans JP", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(chars[i], x + cellSize / 2, y + cellSize / 2 + 2);
      }
    }
    ctx.restore();

    ctx.save();
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1A1B26';
    for (const s of [...strokesRef.current, currentStrokeRef.current]) {
      if (s.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(s[0].x, s[0].y);
      for (let i = 1; i < s.length; i++) ctx.lineTo(s[i].x, s[i].y);
      ctx.stroke();
    }
    ctx.restore();
  };

  useEffect(() => {
    if (currentStep?.stepType === 'write') {
      redrawCanvas();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, showTraceHint]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    currentStrokeRef.current = [getCanvasPoint(e)];
    redrawCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    currentStrokeRef.current.push(getCanvasPoint(e));
    redrawCanvas();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentStrokeRef.current.length > 0) {
      strokesRef.current.push(currentStrokeRef.current);
      currentStrokeRef.current = [];
      redrawCanvas();
    }
  };

  // ========== KANA KEYBOARD ACTIONS ==========
  const handleTip = () => {
    if (!currentStep?.question || kbSubmitted !== 'idle') return;
    const ans = currentStep.question.expectedKana;
    setKbHintMode(true);
    let targetChar: string | null = null;
    for (let i = 0; i < ans.length; i++) {
      if (i >= kbTyped.length || kbTyped[i] !== ans[i]) {
        targetChar = ans[i];
        break;
      }
    }
    setKbHintedKey(targetChar);
  };

  const handleKbSubmit = () => {
    if (!currentStep?.question || !kbTyped || kbSubmitted !== 'idle') return;
    const q = currentStep.question;
    const ok = kbTyped === q.expectedKana;
    setKbHintMode(true);
    setKbSubmitted(ok ? 'ok' : 'bad');
    recordSRSReview(q.vocabId, ok);

    if (ok) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setRightCount((r) => r + 1);
      addXp(16 + Math.min(nextCombo, 8) * 2, nextCombo);
      speakJapanese(q.expectedKana, progress.preferences.speechRate);
      setTimeout(() => advance(false), 750);
    } else {
      setCombo(0);
      setWrongCount((w) => w + 1);
      addMistake({
        id: `mix-kb-${q.vocabId}-${q.formKey ?? 'v'}`,
        kind: q.category === 'tense' ? 'conjugation' : 'vocab',
        prompt: q.prompt,
        expected: q.expectedKana,
        expectedKanji: q.expectedKanji,
        lastUserAnswer: kbTyped,
        reason: q.explanation,
        vocabId: q.vocabId,
        formKey: q.formKey,
      });
    }
  };

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  if (finished) {
    const acc = Math.round((rightCount / Math.max(1, rightCount + wrongCount)) * 100);
    return (
      <div className="stationery-card p-10 text-center space-y-5 min-h-[60vh] flex flex-col items-center justify-center animate-pop">
        <div className="w-20 h-20 rounded-3xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
          <Trophy size={42} />
        </div>
        <h2 className="text-3xl font-display font-bold">全能混合特訓完成！</h2>
        <div className="flex flex-wrap justify-center gap-4 text-sm font-bold">
          <span className="px-4 py-2 rounded-xl bg-matcha-500/15 text-matcha-600 dark:text-matcha-500">
            答啱：{rightCount}
          </span>
          <span className="px-4 py-2 rounded-xl bg-indigojp-500/15 text-indigojp-600 dark:text-indigo-300">
            準確率：{acc}%
          </span>
          <span className="px-4 py-2 rounded-xl bg-washi-100 dark:bg-ink-900">
            用時：{formatTimer(elapsedSec)}
          </span>
        </div>
        <button
          onClick={() => setSeed((s) => s + 1)}
          className="px-7 py-3.5 rounded-2xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold shadow-arcade inline-flex items-center gap-2"
        >
          <RotateCcw size={17} /> 再開一局全新混合特訓
        </button>
      </div>
    );
  }

  const pct = Math.round((idx / queue.length) * 100);
  const modeLabelMap: Record<StepType, string> = {
    mcq: '⚡ 四選一快答',
    match: '🔗 左右配對',
    'kana-kb': '⌨️ 假名鍵盤拼字（帶 💡 提示）',
    write: '✍️ 米字格手寫練習',
  };

  return (
    <div className="stationery-card p-4 sm:p-6 md:p-8 min-h-[66vh] flex flex-col justify-between gap-5 sm:gap-6">
      {/* Top Progress Bar & HUD */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-vermilion-500/15 text-vermilion-600 dark:text-vermilion-500">
              {modeLabelMap[currentStep.stepType]}
            </span>
            {currentStep.isRetry && (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                🔁 錯題重考
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 opacity-75">
              <Clock size={14} /> {formatTimer(elapsedSec)}
            </span>
            <span className="flex items-center gap-1 text-orange-500">
              <Flame size={14} /> 連擊 {combo}x
            </span>
            <span className="opacity-70">
              {idx + 1} / {queue.length}
            </span>
          </div>
        </div>

        <div className="h-2.5 rounded-full bg-washi-200 dark:bg-ink-900 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-vermilion-500 to-amber-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* ================================================================= */}
      {/* STEP TYPE 1: MCQ                                                  */}
      {/* ================================================================= */}
      {currentStep.stepType === 'mcq' && currentStep.question && (
        <div className="flex-1 flex flex-col justify-center gap-5 max-w-4xl w-full mx-auto">
          <div className="p-5 sm:p-8 rounded-3xl bg-sky-50/70 dark:bg-ink-900 border-2 border-sky-200 dark:border-ink-700 text-center space-y-2.5">
            <div className="text-lg sm:text-xl md:text-2xl font-bold font-jp break-words">{currentStep.question.prompt}</div>
            {currentStep.question.subPrompt && (
              <div className="text-sm opacity-70">{currentStep.question.subPrompt}</div>
            )}
            {currentStep.question.hintText && (
              <div>
                {showMcqHint ? (
                  <div className="inline-block px-3 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold font-jp animate-pop">
                    💡 {currentStep.question.hintText}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowMcqHint(true)}
                    className="px-3 py-1 rounded-xl border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-500/20"
                  >
                    💡 需要提示？
                  </button>
                )}
              </div>
            )}
            {currentStep.question.mode === 'audio' && currentStep.question.audioText && (
              <div className="pt-1 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(currentStep.question!.audioText!, progress.preferences.speechRate)
                  }
                  className="px-4 py-2 rounded-xl bg-indigojp-500 text-white font-bold text-xs inline-flex items-center gap-1.5"
                >
                  <Volume2 size={15} /> 🔊 重聽發音
                </button>
                {mcqPicked === null && (
                  <button
                    type="button"
                    onClick={() => advance(false)}
                    className="px-3.5 py-2 rounded-xl border border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold text-xs"
                  >
                    🔇 唔方便聽？跳去下一題 →
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {(currentStep.question.choices ?? []).map((c, cIdx) => {
              const q = currentStep.question!;
              const isAns = cIdx === q.answerIndex;
              const isPicked = mcqPicked === cIdx;
              let cls =
                'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-vermilion-500';
              if (mcqPicked !== null) {
                if (isAns) cls = 'border-matcha-500 bg-matcha-500/15 text-matcha-700 dark:text-matcha-300';
                else if (isPicked) cls = 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300 animate-shake';
                else cls = 'opacity-45 border-washi-200 dark:border-ink-700';
              }
              return (
                <button
                  key={cIdx}
                  disabled={mcqPicked !== null}
                  onClick={() => {
                    setMcqPicked(cIdx);
                    const ok = cIdx === q.answerIndex;
                    recordSRSReview(q.vocabId, ok);
                    if (ok) {
                      const nc = combo + 1;
                      setCombo(nc);
                      setRightCount((r) => r + 1);
                      addXp(14 + nc, nc);
                      speakJapanese(q.expectedKana, progress.preferences.speechRate);
                      setTimeout(() => advance(false), 700);
                    } else {
                      setCombo(0);
                      setWrongCount((w) => w + 1);
                      addMistake({
                        id: `mix-mcq-${q.vocabId}-${q.formKey ?? 'v'}`,
                        kind: q.category === 'tense' ? 'conjugation' : 'vocab',
                        prompt: q.prompt,
                        expected: q.expectedKana,
                        expectedKanji: q.expectedKanji,
                        reason: q.explanation,
                        vocabId: q.vocabId,
                        formKey: q.formKey,
                      });
                    }
                  }}
                  className={`p-5 rounded-2xl border-2 text-left font-jp text-lg font-bold transition-all ${cls}`}
                >
                  {c}
                </button>
              );
            })}
          </div>

          {mcqPicked !== null && mcqPicked !== currentStep.question.answerIndex && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex flex-wrap items-center justify-between gap-3 animate-pop">
              <span className="text-sm font-bold">{currentStep.question.explanation}</span>
              <button
                onClick={() => advance(true)}
                className="px-5 py-2 rounded-xl bg-vermilion-500 text-white font-bold text-sm"
              >
                明白（稍後重考）→
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP TYPE 2: EQUAL-HEIGHT MATCHING                                */}
      {/* ================================================================= */}
      {currentStep.stepType === 'match' && currentStep.matchPairs && (
        <div className="flex-1 flex flex-col justify-center gap-4 max-w-5xl w-full mx-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid grid-rows-4 gap-3">
              {currentStep.matchPairs.map((p) => {
                const done = matchDone.has(p.id);
                const sel = matchLeftSel === p.id;
                return (
                  <button
                    key={`ml-${p.id}`}
                    disabled={done}
                    onClick={() => setMatchLeftSel(p.id)}
                    className={`h-[88px] px-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                      done
                        ? 'opacity-30 border-matcha-500 bg-matcha-500/10 line-through'
                        : sel
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 shadow-md'
                        : 'border-indigojp-500/40 bg-white dark:bg-ink-900 hover:border-vermilion-500'
                    }`}
                  >
                    <div className="font-jp font-bold text-base md:text-lg line-clamp-1">{p.leftText}</div>
                    {p.leftSub && (
                      <div className="text-xs font-semibold text-indigojp-600 dark:text-indigo-300 line-clamp-1">
                        {p.leftSub}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-rows-4 gap-3">
              {matchRightShuffled.map((p) => {
                const done = matchDone.has(p.id);
                const wrong = matchWrongFlash === p.id;
                return (
                  <button
                    key={`mr-${p.id}`}
                    disabled={done || !matchLeftSel}
                    onClick={() => {
                      if (matchLeftSel === p.id) {
                        const nextDone = new Set(matchDone).add(p.id);
                        setMatchDone(nextDone);
                        setMatchLeftSel(null);
                        setCombo((c) => c + 1);
                        setRightCount((r) => r + 1);
                        addXp(10, combo + 1);
                        speakJapanese(p.audioText, progress.preferences.speechRate);
                        if (nextDone.size === currentStep.matchPairs!.length) {
                          setTimeout(() => advance(false), 550);
                        }
                      } else {
                        setCombo(0);
                        setWrongCount((w) => w + 1);
                        setMatchWrongFlash(p.id);
                        setTimeout(() => setMatchWrongFlash(null), 420);
                      }
                    }}
                    className={`h-[88px] px-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all ${
                      done
                        ? 'opacity-30 border-matcha-500 bg-matcha-500/10 line-through'
                        : wrong
                        ? 'border-rose-500 bg-rose-500/15 animate-shake'
                        : matchLeftSel
                        ? 'border-indigojp-500/40 bg-white dark:bg-ink-900 hover:border-vermilion-500'
                        : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900/60 opacity-80'
                    }`}
                  >
                    <div className="font-jp font-bold text-base md:text-lg line-clamp-1">{p.rightText}</div>
                    {p.rightSub && p.rightSub !== p.rightText && (
                      <div className="font-jp text-xs text-vermilion-500 line-clamp-1">{p.rightSub}</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP TYPE 3: KANA KEYBOARD WITH TIP + GREEN/RED DIFF              */}
      {/* ================================================================= */}
      {currentStep.stepType === 'kana-kb' && currentStep.question && (
        <div className="flex-1 flex flex-col justify-center gap-4 max-w-3xl w-full mx-auto">
          <div className="p-6 rounded-3xl bg-amber-50/60 dark:bg-ink-900 border-2 border-amber-200 dark:border-ink-700 text-center space-y-2">
            <div className="text-xl md:text-2xl font-bold font-jp">{currentStep.question.prompt}</div>
            {currentStep.question.subPrompt && (
              <div className="text-sm font-semibold opacity-75">{currentStep.question.subPrompt}</div>
            )}
            {currentStep.question.hintText && (
              <div>
                {showKanjiHint ? (
                  <span className="inline-block px-3 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold font-jp animate-pop">
                    💡 {currentStep.question.hintText}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowKanjiHint(true)}
                    className="px-3 py-1 rounded-xl border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-500/20"
                  >
                    💡 需要提示？
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Typed Display with Per-Char Green/Red Diff */}
          <div
            className={`min-h-[68px] px-4 py-3 rounded-2xl border-2 flex items-center justify-center gap-1 font-jp text-3xl font-black bg-white dark:bg-ink-900 ${
              kbSubmitted === 'ok'
                ? 'border-matcha-500 bg-matcha-500/10'
                : kbSubmitted === 'bad'
                ? 'border-rose-500 bg-rose-500/10 animate-shake'
                : 'border-indigojp-500/50'
            }`}
          >
            {!kbTyped ? (
              <span className="text-sm font-sans font-semibold opacity-40">
                撳下面假名鍵盤拼出平假名…
              </span>
            ) : (
              kbTyped.split('').map((ch, i) => {
                const ans = currentStep.question!.expectedKana;
                const color = !kbHintMode
                  ? ''
                  : i < ans.length && ch === ans[i]
                  ? 'text-matcha-600 dark:text-matcha-400'
                  : 'text-rose-500';
                return (
                  <span key={i} className={color}>
                    {ch}
                  </span>
                );
              })
            )}
          </div>

          {/* Action Row: Tip / Delete / Submit */}
          <div className="grid grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={handleTip}
              disabled={kbSubmitted !== 'idle'}
              className="py-3 rounded-xl border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 font-bold text-sm flex items-center justify-center gap-1"
            >
              <Lightbulb size={16} /> 提示
            </button>
            <button
              type="button"
              onClick={() => {
                setKbTyped((t) => t.slice(0, -1));
                setKbHintedKey(null);
              }}
              disabled={kbSubmitted !== 'idle' || !kbTyped}
              className="py-3 rounded-xl border-2 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-bold text-sm flex items-center justify-center gap-1"
            >
              <Delete size={16} /> 刪除
            </button>
            <button
              type="button"
              onClick={handleKbSubmit}
              disabled={kbSubmitted !== 'idle' || !kbTyped}
              className="col-span-2 py-3 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-base shadow-arcade disabled:opacity-50"
            >
              確定提交 ↵
            </button>
          </div>

          {/* On-Screen Kana Keys */}
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
            {kanaKeys.map((k, i) => {
              const isHint = kbHintedKey === k;
              return (
                <button
                  key={`${k}-${i}`}
                  type="button"
                  disabled={kbSubmitted !== 'idle'}
                  onClick={() => {
                    setKbTyped((t) => t + k);
                    setKbHintedKey(null);
                  }}
                  className={`py-3.5 rounded-2xl border-2 font-jp text-2xl font-bold transition-all active:scale-95 ${
                    isHint
                      ? 'border-amber-500 bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 ring-2 ring-amber-400 animate-pulse'
                      : 'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-indigojp-500'
                  }`}
                >
                  {k}
                </button>
              );
            })}
          </div>

          {kbSubmitted === 'bad' && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 flex flex-wrap items-center justify-between gap-3 animate-pop">
              <div className="text-sm font-bold">
                正確答案：<span className="font-jp text-lg text-matcha-600 dark:text-matcha-400">{currentStep.question.expectedKana}</span> — {currentStep.question.explanation}
              </div>
              <button
                onClick={() => advance(true)}
                className="px-5 py-2 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold text-sm"
              >
                下一題（稍後重考）→
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP TYPE 4: HANDWRITING CANVAS WITH GRID + TRACE HINT            */}
      {/* ================================================================= */}
      {currentStep.stepType === 'write' && currentStep.question && (
        <div className="flex-1 flex flex-col justify-center gap-4 max-w-4xl w-full mx-auto">
          <div className="p-5 rounded-3xl bg-emerald-50/70 dark:bg-ink-900 border-2 border-emerald-200 dark:border-ink-700 text-center space-y-1">
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              ✍️ 用滑鼠或者手指喺下面米字格寫出日文！
            </div>
            <div className="text-xl md:text-2xl font-bold font-jp">{currentStep.question.prompt}</div>
          </div>

          <canvas
            ref={canvasRef}
            width={800}
            height={280}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="w-full h-[260px] md:h-[300px] bg-white rounded-2xl border-2 border-indigojp-500/50 touch-none cursor-crosshair shadow-inner"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowTraceHint((h) => !h)}
                className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
                  showTraceHint
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
                    : 'border-washi-200 dark:border-ink-700'
                }`}
              >
                <Eye size={15} /> {showTraceHint ? '隱藏描紅' : '開啟描紅提示'}
              </button>
              <button
                type="button"
                onClick={() => {
                  strokesRef.current = [];
                  currentStrokeRef.current = [];
                  redrawCanvas();
                }}
                className="px-4 py-2.5 rounded-xl border border-washi-200 dark:border-ink-700 text-xs font-bold flex items-center gap-1.5"
              >
                <Eraser size={15} /> 清空重寫
              </button>
              <button
                type="button"
                onClick={() => speakJapanese(currentStep.question!.expectedKana, progress.preferences.speechRate)}
                className="px-4 py-2.5 rounded-xl border border-washi-200 dark:border-ink-700 text-xs font-bold flex items-center gap-1.5"
              >
                <Volume2 size={15} /> 聽發音
              </button>
            </div>

            {!writeRevealed ? (
              <button
                type="button"
                onClick={() => {
                  setWriteRevealed(true);
                  speakJapanese(currentStep.question!.expectedKana, progress.preferences.speechRate);
                }}
                className="px-6 py-2.5 rounded-xl bg-vermilion-500 text-white font-bold text-sm shadow-arcade"
              >
                核對寫法
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 animate-pop">
                <span className="font-jp font-black text-xl text-vermilion-500 mr-2">
                  {currentStep.question.expectedKanji || currentStep.question.expectedKana}（{currentStep.question.expectedKana}）
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCombo(0);
                    setWrongCount((w) => w + 1);
                    recordSRSReview(currentStep.question!.vocabId, false);
                    advance(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 font-bold text-xs"
                >
                  寫錯咗（稍後再練）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nc = combo + 1;
                    setCombo(nc);
                    setRightCount((r) => r + 1);
                    addXp(18, nc);
                    recordSRSReview(currentStep.question!.vocabId, true);
                    advance(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-matcha-500 text-white font-bold text-xs inline-flex items-center gap-1"
                >
                  <CheckCircle2 size={15} /> 寫啱！（+18 XP）
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtle Footer Hint */}
      <div className="text-[11px] opacity-55 flex items-center justify-between pt-2 border-t border-washi-200 dark:border-ink-700">
        <span>答錯嘅題目會自動安排喺 2–3 題後重考鞏固記憶</span>
        <span className="inline-flex items-center gap-1">
          <Sparkles size={12} /> 嚴格鎖定已學範圍
        </span>
      </div>
    </div>
  );
};

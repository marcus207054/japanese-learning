import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Eraser, Eye, Flame, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { DynamicQuestion, generateChapterQuestions, PracticeFocus } from '../../utils/questionGenerator';
import { speakJapanese } from '../../utils/speech';
import { useApp } from '../../context/AppContext';

interface HandwritingGameProps {
  chapterOrder: number;
  focus: PracticeFocus;
}

/**
 * ✍️ 獨立手寫畫布練習模式（米字格＋描紅提示）
 */
export const HandwritingGame: React.FC<HandwritingGameProps> = ({ chapterOrder, focus }) => {
  const { progress, addXp, recordSRSReview } = useApp();
  const [seed, setSeed] = useState(0);

  const questions = useMemo<DynamicQuestion[]>(
    () =>
      generateChapterQuestions({
        chapterOrder,
        focus,
        count: 10,
        forGame: 'typing',
        includePrevious: true,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapterOrder, focus, seed]
  );

  const [idx, setIdx] = useState(0);
  const [showTraceHint, setShowTraceHint] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Array<Array<{ x: number; y: number }>>>([]);
  const currentStrokeRef = useRef<Array<{ x: number; y: number }>>([]);
  const drawingRef = useRef(false);

  const current = questions[idx];

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const target = current.expectedKanji || current.expectedKana;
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
    redrawCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, showTraceHint, seed]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const nextCard = (ok: boolean) => {
    if (!current) return;
    recordSRSReview(current.vocabId, ok);
    if (ok) {
      const nc = combo + 1;
      setCombo(nc);
      setScore((s) => s + 1);
      addXp(18, nc);
    } else {
      setCombo(0);
    }
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setShowTraceHint(false);
    setRevealed(false);
    setIdx((i) => i + 1);
  };

  if (!current) {
    return (
      <div className="stationery-card p-10 text-center space-y-4 min-h-[60vh] flex flex-col items-center justify-center animate-pop">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
          <Trophy size={34} />
        </div>
        <h3 className="text-2xl font-display font-bold">
          手寫練習完成！寫啱 {score} / {questions.length} 題
        </h3>
        <button
          onClick={() => {
            setIdx(0);
            setScore(0);
            setCombo(0);
            setRevealed(false);
            setShowTraceHint(false);
            strokesRef.current = [];
            setSeed((s) => s + 1);
          }}
          className="px-6 py-3 rounded-xl bg-vermilion-500 text-white font-bold text-sm shadow-arcade inline-flex items-center gap-2"
        >
          <RotateCcw size={16} /> 再抽 10 條手寫題
        </button>
      </div>
    );
  }

  return (
    <div className="stationery-card p-6 md:p-8 min-h-[66vh] flex flex-col justify-between gap-5">
      <div className="flex items-center justify-between text-xs font-bold">
        <span>
          ✍️ 獨立米字格手寫練習 · 第 {idx + 1} / {questions.length} 題
        </span>
        <span className="text-orange-500 flex items-center gap-1">
          <Flame size={14} /> 連擊 {combo}x
        </span>
      </div>

      <div className="p-5 rounded-3xl bg-emerald-50/70 dark:bg-ink-900 border-2 border-emerald-200 dark:border-ink-700 text-center space-y-1.5">
        <div className="text-xl md:text-2xl font-bold font-jp">{current.prompt}</div>
        {current.subPrompt && <div className="text-sm opacity-75">{current.subPrompt}</div>}
        {current.hintText && showTraceHint && (
          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
            💡 {current.hintText}
          </div>
        )}
      </div>

      <canvas
        ref={canvasRef}
        width={900}
        height={320}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawingRef.current = true;
          currentStrokeRef.current = [getPoint(e)];
          redrawCanvas();
        }}
        onPointerMove={(e) => {
          if (!drawingRef.current) return;
          currentStrokeRef.current.push(getPoint(e));
          redrawCanvas();
        }}
        onPointerUp={() => {
          if (!drawingRef.current) return;
          drawingRef.current = false;
          if (currentStrokeRef.current.length > 0) {
            strokesRef.current.push(currentStrokeRef.current);
            currentStrokeRef.current = [];
            redrawCanvas();
          }
        }}
        className="w-full flex-1 min-h-[260px] md:min-h-[320px] bg-white rounded-2xl border-2 border-indigojp-500/50 touch-none cursor-crosshair shadow-inner"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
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
            onClick={() => speakJapanese(current.expectedKana, progress.preferences.speechRate)}
            className="px-4 py-2.5 rounded-xl border border-washi-200 dark:border-ink-700 text-xs font-bold flex items-center gap-1.5"
          >
            <Volume2 size={15} /> 聽發音
          </button>
        </div>

        {!revealed ? (
          <button
            type="button"
            onClick={() => {
              setRevealed(true);
              speakJapanese(current.expectedKana, progress.preferences.speechRate);
            }}
            className="px-6 py-2.5 rounded-xl bg-vermilion-500 text-white font-bold text-sm shadow-arcade"
          >
            核對寫法
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 animate-pop">
            <span className="font-jp font-black text-xl text-vermilion-500 mr-2">
              {current.expectedKanji || current.expectedKana}（{current.expectedKana}）
            </span>
            <button
              type="button"
              onClick={() => nextCard(false)}
              className="px-4 py-2.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 font-bold text-xs"
            >
              寫錯咗
            </button>
            <button
              type="button"
              onClick={() => nextCard(true)}
              className="px-5 py-2.5 rounded-xl bg-matcha-500 text-white font-bold text-xs inline-flex items-center gap-1"
            >
              <CheckCircle2 size={15} /> 寫啱！（+18 XP）
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

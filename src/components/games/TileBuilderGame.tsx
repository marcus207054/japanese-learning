import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { DynamicQuestion, generateChapterQuestions, PracticeFocus } from '../../utils/questionGenerator';
import { speakJapanese } from '../../utils/speech';
import { useApp } from '../../context/AppContext';
import { AudioButton } from '../AudioButton';

interface TileBuilderGameProps {
  chapterOrder: number;
  focus: PracticeFocus;
}

/**
 * 🧩 詞塊砌圖工場 (Tactile Conjugation & Kana Tile Puzzle)
 * 唔使打字！直接撳散開嘅詞幹＋詞尾／假名積木，砌出正確日文單字或者活用變化！
 */
export const TileBuilderGame: React.FC<TileBuilderGameProps> = ({ chapterOrder, focus }) => {
  const { progress, addXp, recordSRSReview, addMistake } = useApp();
  const [seed, setSeed] = useState(0);

  const questions = useMemo<DynamicQuestion[]>(
    () =>
      generateChapterQuestions({
        chapterOrder,
        focus,
        count: 10,
        forGame: 'tile',
        includePrevious: true,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapterOrder, focus, seed]
  );

  const [idx, setIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong'>('playing');
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const current = questions[idx];

  const scrambledTiles = useMemo(() => {
    if (!current) return [];
    const base = current.tilePieces && current.tilePieces.length > 0
      ? current.tilePieces
      : current.expectedKana.split('');
    // Add 2 decoy kana tiles to make the puzzle genuinely fun!
    const decoys = ['て', 'た', 'な', 'い', 'る', 'す', 'ま', 'れ', 'せ'].filter(
      (d) => !base.includes(d)
    );
    const combined = [...base, decoys[0] ?? 'を', decoys[1] ?? 'ん'];
    return combined.sort(() => Math.random() - 0.5);
  }, [current]);

  if (!current) {
    return (
      <div className="stationery-card p-8 text-center space-y-4 animate-pop">
        <div className="text-4xl">🧩</div>
        <h3 className="text-2xl font-display font-bold">
          砌圖工場挑戰完成！答啱 {score} / {questions.length} 題
        </h3>
        <button
          onClick={() => {
            setIdx(0);
            setScore(0);
            setCombo(0);
            setPickedIndices([]);
            setStatus('playing');
            setSeed((s) => s + 1);
          }}
          className="px-6 py-2.5 rounded-xl bg-vermilion-500 text-white font-bold text-sm shadow-arcade inline-flex items-center gap-1.5"
        >
          <RotateCcw size={15} /> 再抽 10 條新砌圖
        </button>
      </div>
    );
  }

  const builtString = pickedIndices.map((i) => scrambledTiles[i]).join('');

  const handleToggleTile = (tileIdx: number) => {
    if (status !== 'playing') return;
    if (pickedIndices.includes(tileIdx)) {
      setPickedIndices((prev) => prev.filter((i) => i !== tileIdx));
    } else {
      setPickedIndices((prev) => [...prev, tileIdx]);
    }
  };

  const handleCheck = () => {
    if (!builtString) return;
    const isCorrect = builtString === current.expectedKana;
    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 1);
      setStatus('correct');
      addXp(15 + nextCombo * 2, nextCombo);
      recordSRSReview(current.vocabId, true);
      speakJapanese(current.expectedKana, progress.preferences.speechRate);
    } else {
      setCombo(0);
      setStatus('wrong');
      recordSRSReview(current.vocabId, false);
      addMistake({
        id: `tile-${current.vocabId}-${current.formKey ?? 'v'}`,
        kind: current.category === 'tense' ? 'conjugation' : 'vocab',
        prompt: current.prompt,
        expected: current.expectedKana,
        expectedKanji: current.expectedKanji,
        lastUserAnswer: builtString,
        reason: current.explanation,
        vocabId: current.vocabId,
        formKey: current.formKey,
      });
    }
  };

  const handleNext = () => {
    setIdx((i) => i + 1);
    setPickedIndices([]);
    setShowHint(false);
    setStatus('playing');
  };

  return (
    <div className="stationery-card p-6 md:p-10 min-h-[66vh] flex flex-col justify-between gap-6">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-1.5">
          🧩 詞塊砌圖工場 · 第 {idx + 1} / {questions.length} 題
        </span>
        <span className="text-orange-500 flex items-center gap-1">
          <Flame size={14} /> 連擊 {combo}x
        </span>
      </div>

      <div className="p-5 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 text-center space-y-2">
        <div className="text-base md:text-lg font-bold font-jp">{current.prompt}</div>
        {current.subPrompt && <div className="text-xs opacity-70">{current.subPrompt}</div>}
        {current.hintText && (
          <div>
            {showHint ? (
              <span className="inline-block px-3 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold font-jp animate-pop">
                💡 {current.hintText}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="px-3 py-1 rounded-xl border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-500/20"
              >
                💡 需要提示？
              </button>
            )}
          </div>
        )}
      </div>

      {/* Assembly Slot */}
      <div
        className={`min-h-[68px] p-3 rounded-2xl border-2 border-dashed flex flex-wrap items-center justify-center gap-2 ${
          status === 'correct'
            ? 'border-matcha-500 bg-matcha-500/10'
            : status === 'wrong'
            ? 'border-rose-500 bg-rose-500/10 animate-shake'
            : 'border-indigojp-500/40 bg-washi-100/60 dark:bg-ink-900/60'
        }`}
      >
        {pickedIndices.length === 0 ? (
          <span className="text-xs opacity-50">撳下面啲日文積木砌出答案（有 2 塊係干擾積木！）</span>
        ) : (
          pickedIndices.map((tIdx) => (
            <button
              key={`slot-${tIdx}`}
              onClick={() => handleToggleTile(tIdx)}
              className="px-4 py-2 rounded-xl bg-indigojp-500 text-white font-jp font-bold text-lg shadow-sm hover:bg-rose-500 transition-colors"
            >
              {scrambledTiles[tIdx]}
            </button>
          ))
        )}
      </div>

      {/* Tile Bank */}
      <div className="flex flex-wrap justify-center gap-2.5">
        {scrambledTiles.map((piece, tIdx) => {
          const used = pickedIndices.includes(tIdx);
          return (
            <button
              key={`bank-${tIdx}`}
              disabled={used || status !== 'playing'}
              onClick={() => handleToggleTile(tIdx)}
              className={`px-4 py-2.5 rounded-xl border-2 font-jp font-bold text-lg transition-all ${
                used
                  ? 'opacity-20 border-dashed border-washi-300 dark:border-ink-700'
                  : 'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-vermilion-500 hover:-translate-y-0.5 shadow-sm'
              }`}
            >
              {piece}
            </button>
          );
        })}
      </div>

      {status === 'playing' ? (
        <div className="flex gap-2">
          <button
            onClick={() => setPickedIndices([])}
            className="px-4 py-3 rounded-xl border border-washi-200 dark:border-ink-700 text-xs font-bold"
          >
            重砌
          </button>
          <button
            onClick={handleCheck}
            disabled={pickedIndices.length === 0}
            className="flex-1 py-3 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold shadow-arcade disabled:opacity-50"
          >
            完成砌圖！
          </button>
        </div>
      ) : (
        <div
          className={`p-4 rounded-2xl border space-y-3 animate-pop ${
            status === 'correct'
              ? 'bg-matcha-500/10 border-matcha-500/40'
              : 'bg-rose-500/10 border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-sm font-bold">
            <span className="flex items-center gap-1.5">
              {status === 'correct' ? (
                <CheckCircle2 className="text-matcha-500" size={18} />
              ) : (
                <XCircle className="text-rose-500" size={18} />
              )}
              {current.explanation}
            </span>
            <AudioButton text={current.expectedKana} size="sm" />
          </div>
          <button
            onClick={handleNext}
            className="w-full py-2.5 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold text-sm inline-flex items-center justify-center gap-1.5"
          >
            <Sparkles size={15} /> 下一題 →
          </button>
        </div>
      )}
    </div>
  );
};

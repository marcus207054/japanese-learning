import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flame, Headphones, RefreshCw, RotateCcw, Volume2, XCircle } from 'lucide-react';
import {
  DynamicQuestion,
  generateChapterQuestions,
  generateNonListeningReplacement,
  PracticeFocus,
} from '../../utils/questionGenerator';
import { speakJapanese } from '../../utils/speech';
import { useApp } from '../../context/AppContext';

interface AudioSniperGameProps {
  chapterOrder: number;
  focus: PracticeFocus;
}

/**
 * 🎧 聽力狙擊手 (Audio Sniper)
 * 自動播放日文發音（單字或動詞活用），喺倒數計時條完結前極速狙擊正確答案！
 * 專治「睇得明但聽唔出」嘅日文學習痛點！
 */
export const AudioSniperGame: React.FC<AudioSniperGameProps> = ({ chapterOrder, focus }) => {
  const { progress, addXp, recordSRSReview, addMistake } = useApp();
  const [seed, setSeed] = useState(0);

  const [questions, setQuestions] = useState<DynamicQuestion[]>(() =>
    generateChapterQuestions({
      chapterOrder,
      focus,
      count: 15,
      forGame: 'audio',
      includePrevious: true,
    })
  );

  useEffect(() => {
    setQuestions(
      generateChapterQuestions({
        chapterOrder,
        focus,
        count: 15,
        forGame: 'audio',
        includePrevious: true,
      })
    );
    setIdx(0);
    setPicked(null);
  }, [chapterOrder, focus, seed]);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);

  const current = questions[idx];

  // Auto-speak each new listening target
  useEffect(() => {
    if (current?.audioText && picked === null) {
      speakJapanese(current.audioText, progress.preferences.speechRate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  if (!current) {
    return (
      <div className="stationery-card p-8 text-center space-y-4 animate-pop">
        <div className="text-4xl">🎯</div>
        <h3 className="text-2xl font-display font-bold">
          聽力狙擊完成！命中 {score} / {questions.length} 題
        </h3>
        <button
          onClick={() => {
            setIdx(0);
            setPicked(null);
            setCombo(0);
            setScore(0);
            setSeed((s) => s + 1);
          }}
          className="px-6 py-2.5 rounded-xl bg-vermilion-500 text-white font-bold text-sm shadow-arcade inline-flex items-center gap-1.5"
        >
          <RotateCcw size={15} /> 再開 10 題聽力狙擊
        </button>
      </div>
    );
  }

  const handleChoose = (cIdx: number) => {
    if (picked !== null) return;
    setPicked(cIdx);
    const ok = cIdx === current.answerIndex;
    recordSRSReview(current.vocabId, ok);

    if (ok) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 1);
      addXp(14 + Math.min(nextCombo, 8) * 2, nextCombo);
    } else {
      setCombo(0);
      addMistake({
        id: `sniper-${current.vocabId}-${current.formKey ?? 'v'}`,
        kind: current.category === 'tense' ? 'conjugation' : 'vocab',
        prompt: `${current.prompt}（原音：${current.expectedKana}）`,
        expected: current.expectedKana,
        expectedKanji: current.expectedKanji,
        reason: current.explanation,
        vocabId: current.vocabId,
        formKey: current.formKey,
      });
    }
  };

  return (
    <div className="stationery-card p-6 md:p-10 min-h-[66vh] flex flex-col justify-between gap-6">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-1.5">
          <Headphones size={16} className="text-indigojp-500" />
          聽力狙擊手 · 第 {idx + 1} / {questions.length} 題
        </span>
        <span className="text-orange-500 flex items-center gap-1">
          <Flame size={14} /> 連擊 {combo}x
        </span>
      </div>

      <div className="p-6 rounded-2xl bg-gradient-to-br from-indigojp-500/10 to-vermilion-500/10 border border-indigojp-500/30 text-center space-y-3">
        <div className="text-base md:text-lg font-bold font-jp">{current.prompt}</div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {current.audioText && (
            <button
              type="button"
              onClick={() => speakJapanese(current.audioText!, progress.preferences.speechRate)}
              className="px-6 py-3 rounded-2xl bg-indigojp-500 hover:bg-indigojp-600 text-white font-bold text-sm inline-flex items-center gap-2 shadow-arcade"
            >
              <Volume2 size={18} /> 🔊 重聽發音
            </button>
          )}
          {picked === null && current.mode === 'audio' && (
            <button
              type="button"
              onClick={() => {
                const rep = generateNonListeningReplacement(
                  chapterOrder,
                  focus,
                  new Set(questions.map((x) => x.vocabId))
                );
                if (rep && rep.choices && rep.choices.length > 0) {
                  setQuestions((prev) => prev.map((item, i) => (i === idx ? rep : item)));
                }
              }}
              className="px-4 py-3 rounded-2xl border border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold text-xs inline-flex items-center gap-1.5 hover:bg-amber-500/20"
            >
              <RefreshCw size={14} /> 🔇 唔方便聽？換成文字題
            </button>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {(current.choices ?? []).map((choice, cIdx) => {
          const isAns = cIdx === current.answerIndex;
          const isPicked = picked === cIdx;
          let cls =
            'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-vermilion-500';
          if (picked !== null) {
            if (isAns) cls = 'border-matcha-500 bg-matcha-500/15 text-matcha-700 dark:text-matcha-300';
            else if (isPicked) cls = 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300';
            else cls = 'opacity-45 border-washi-200 dark:border-ink-700';
          }
          return (
            <button
              key={cIdx}
              disabled={picked !== null}
              onClick={() => handleChoose(cIdx)}
              className={`p-4 rounded-2xl border-2 text-left font-jp font-bold transition-all ${cls}`}
            >
              {choice}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div
          className={`p-4 rounded-2xl border space-y-3 animate-pop ${
            picked === current.answerIndex
              ? 'bg-matcha-500/10 border-matcha-500/40'
              : 'bg-rose-500/10 border-rose-500/40'
          }`}
        >
          <div className="text-sm font-bold flex items-center gap-1.5">
            {picked === current.answerIndex ? (
              <CheckCircle2 className="text-matcha-500" size={18} />
            ) : (
              <XCircle className="text-rose-500" size={18} />
            )}
            {current.explanation}
          </div>
          <button
            onClick={() => {
              setIdx((i) => i + 1);
              setPicked(null);
            }}
            className="w-full py-2.5 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold text-sm"
          >
            下一題 →
          </button>
        </div>
      )}
    </div>
  );
};

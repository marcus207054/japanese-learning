import React, { useMemo, useState } from 'react';
import { Flame, Link2, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import {
  generateSpeedMatchPairs,
  PracticeFocus,
  SpeedMatchPair,
} from '../../utils/questionGenerator';
import { speakJapanese } from '../../utils/speech';
import { useApp } from '../../context/AppContext';

interface SpeedMatchGameProps {
  chapterOrder: number;
  focus: PracticeFocus;
}

/**
 * 🔗 閃電連線配對 (Speed Link Matching)
 * 大舞台滿版佈局 ＋ 左右兩欄嚴格等高（每列固定 h-[96px] 居中對齊）！
 */
export const SpeedMatchGame: React.FC<SpeedMatchGameProps> = ({ chapterOrder, focus }) => {
  const { progress, addXp, recordSRSReview } = useApp();
  const [wave, setWave] = useState(1);
  const [seed, setSeed] = useState(0);

  const pairs = useMemo<SpeedMatchPair[]>(
    () => generateSpeedMatchPairs(chapterOrder, focus, 5),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapterOrder, focus, seed, wave]
  );

  const rightShuffled = useMemo(
    () => [...pairs].sort(() => Math.random() - 0.5),
    [pairs]
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [totalCleared, setTotalCleared] = useState(0);

  const waveComplete = pairs.length > 0 && matchedIds.size === pairs.length;

  const handleSelectRight = (pair: SpeedMatchPair) => {
    if (!selectedLeft || matchedIds.has(pair.id)) return;

    if (selectedLeft === pair.id) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setTotalCleared((t) => t + 1);
      setMatchedIds((prev) => new Set(prev).add(pair.id));
      setSelectedLeft(null);
      addXp(10 + Math.min(nextCombo, 10) * 2, nextCombo);
      recordSRSReview(pair.vocabId, true);
      speakJapanese(pair.audioText, progress.preferences.speechRate);
    } else {
      setCombo(0);
      setWrongFlash(pair.id);
      recordSRSReview(pair.vocabId, false);
      setTimeout(() => setWrongFlash(null), 420);
    }
  };

  const nextWave = () => {
    setMatchedIds(new Set());
    setSelectedLeft(null);
    setWave((w) => w + 1);
  };

  const resetAll = () => {
    setMatchedIds(new Set());
    setSelectedLeft(null);
    setCombo(0);
    setWave(1);
    setSeed((s) => s + 1);
  };

  return (
    <div className="stationery-card p-6 md:p-8 min-h-[66vh] flex flex-col justify-between gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-display font-bold flex items-center gap-2">
            <Link2 className="text-indigojp-500" size={22} />
            閃電連線配對（第 {wave} 波）
          </h3>
          <p className="text-xs opacity-75 mt-0.5">
            先撳左邊題目，再極速撳右邊正確配對！左右兩欄等高對齊，零盲目翻牌記憶！
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center gap-1">
            <Flame size={14} /> 連擊 {combo}x
          </span>
          <span className="px-3 py-1.5 rounded-full bg-matcha-500/15 text-matcha-600 dark:text-matcha-500">
            累積配對：{totalCleared}
          </span>
          <button
            onClick={resetAll}
            className="px-3 py-1.5 rounded-xl bg-washi-100 dark:bg-ink-900 hover:text-vermilion-500 inline-flex items-center gap-1"
          >
            <RotateCcw size={13} /> 換組
          </button>
        </div>
      </div>

      {waveComplete ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 animate-pop">
          <div className="w-18 h-18 p-4 rounded-3xl bg-matcha-500/15 text-matcha-600 dark:text-matcha-500 flex items-center justify-center">
            <Trophy size={38} />
          </div>
          <div className="text-2xl font-display font-bold">第 {wave} 波全數配對成功！</div>
          <button
            onClick={nextWave}
            className="px-7 py-3.5 rounded-2xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm shadow-arcade inline-flex items-center gap-2"
          >
            <Sparkles size={16} /> 進入第 {wave + 1} 波（隨機抽 5 對新詞）→
          </button>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-2 gap-2.5 sm:gap-4 md:gap-6 items-stretch">
          {/* Left Column — Strict Equal Row Heights */}
          <div className="grid grid-rows-5 gap-2.5 sm:gap-3">
            {pairs.map((p) => {
              const done = matchedIds.has(p.id);
              const selected = selectedLeft === p.id;
              return (
                <button
                  key={`L-${p.id}`}
                  disabled={done}
                  onClick={() => setSelectedLeft(p.id)}
                  className={`h-[82px] sm:h-[92px] md:h-[100px] px-2 sm:px-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all min-w-0 ${
                    done
                      ? 'opacity-30 border-matcha-500 bg-matcha-500/10 line-through'
                      : selected
                      ? 'border-vermilion-500 bg-vermilion-500/10 scale-[1.01] shadow-md'
                      : 'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-indigojp-500'
                  }`}
                >
                  <div className="font-jp font-bold text-sm sm:text-base md:text-xl leading-tight line-clamp-2 break-words max-w-full">
                    {p.leftText}
                  </div>
                  {p.leftSub && (
                    <div className="text-[11px] sm:text-xs md:text-sm font-semibold text-indigojp-600 dark:text-indigo-300 mt-1 line-clamp-1 max-w-full">
                      {p.leftSub}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Column — Exact Same Fixed Height per Row */}
          <div className="grid grid-rows-5 gap-2.5 sm:gap-3">
            {rightShuffled.map((p) => {
              const done = matchedIds.has(p.id);
              const isWrong = wrongFlash === p.id;
              return (
                <button
                  key={`R-${p.id}`}
                  disabled={done || !selectedLeft}
                  onClick={() => handleSelectRight(p)}
                  className={`h-[82px] sm:h-[92px] md:h-[100px] px-2 sm:px-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all min-w-0 ${
                    done
                      ? 'opacity-30 border-matcha-500 bg-matcha-500/10 line-through'
                      : isWrong
                      ? 'border-rose-500 bg-rose-500/15 animate-shake'
                      : selectedLeft
                      ? 'border-indigojp-500/40 bg-white dark:bg-ink-900 hover:border-vermilion-500 hover:bg-vermilion-500/5'
                      : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900/60 opacity-80'
                  }`}
                >
                  <div className="font-jp font-bold text-sm sm:text-base md:text-xl leading-tight line-clamp-2 break-words max-w-full">
                    {p.rightText}
                  </div>
                  {p.rightSub && p.rightSub !== p.rightText && (
                    <div className="font-jp text-[11px] sm:text-xs md:text-sm text-vermilion-500 mt-1 line-clamp-1 max-w-full">
                      {p.rightSub}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

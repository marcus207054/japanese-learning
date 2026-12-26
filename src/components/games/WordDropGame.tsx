import React, { useEffect, useRef, useState } from 'react';
import { Flame, Play, RotateCcw, Shield, Zap } from 'lucide-react';
import { DynamicQuestion, generateChapterQuestions, PracticeFocus } from '../../utils/questionGenerator';
import { normalizeJapaneseAnswer, romajiToHiragana } from '../../utils/romajiToKana';
import { speakJapanese } from '../../utils/speech';
import { useApp } from '../../context/AppContext';

interface FallingMeteor {
  uid: string;
  q: DynamicQuestion;
  xPercent: number;
  yPercent: number;
  speed: number;
}

interface WordDropGameProps {
  chapterOrder: number;
  focus: PracticeFocus;
  onComplete?: (score: number) => void;
}

/**
 * 👾 經典太空侵略者防衛戰 (Space Invaders / Word Drop)
 * 日文單字或者活用題目會由天空跌落嚟，輸入平假名（直打羅馬字自動轉）發射雷射擊落隕石！
 */
export const WordDropGame: React.FC<WordDropGameProps> = ({
  chapterOrder,
  focus,
  onComplete,
}) => {
  const { progress, addXp, recordSRSReview, addMistake } = useApp();

  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [unlimitedHp, setUnlimitedHp] = useState(true);
  const [meteors, setMeteors] = useState<FallingMeteor[]>([]);
  const [hp, setHp] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [lastBlast, setLastBlast] = useState<string>('');

  const poolRef = useRef<DynamicQuestion[]>([]);
  const poolIdxRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const refillPool = () => {
    poolRef.current = generateChapterQuestions({
      chapterOrder,
      focus,
      count: 30,
      forGame: 'typing',
      includePrevious: true,
    });
    poolIdxRef.current = 0;
  };

  const spawnMeteor = () => {
    if (poolIdxRef.current >= poolRef.current.length) refillPool();
    const q = poolRef.current[poolIdxRef.current++];
    if (!q) return;
    const xPercent = 12 + Math.floor(Math.random() * 72);
    const speed = 0.65 + Math.min(score * 0.03, 0.9);
    setMeteors((prev) => [
      ...prev.slice(-4), // cap on-screen meteors to 5 for readability
      {
        uid: `${q.id}-${Date.now()}`,
        q,
        xPercent,
        yPercent: 4,
        speed,
      },
    ]);
  };

  const startGame = () => {
    refillPool();
    setMeteors([]);
    setHp(3);
    setScore(0);
    setCombo(0);
    setInputVal('');
    setLastBlast('');
    setGameOver(false);
    setRunning(true);
    setTimeout(() => {
      spawnMeteor();
      inputRef.current?.focus();
    }, 80);
  };

  // Game loop tick (120ms)
  useEffect(() => {
    if (!running || gameOver) return;
    const tick = window.setInterval(() => {
      setMeteors((prev) => {
        const survivors: FallingMeteor[] = [];
        let hitsTaken = 0;

        for (const m of prev) {
          const nextY = m.yPercent + m.speed;
          if (nextY >= 86) {
            hitsTaken += 1;
            setLastBlast(`💥 漏咗！「${m.q.expectedKana}」— ${m.q.explanation}`);
            addMistake({
              id: `drop-${m.q.vocabId}-${m.q.formKey ?? 'v'}`,
              kind: m.q.category === 'tense' ? 'conjugation' : 'vocab',
              prompt: m.q.prompt,
              expected: m.q.expectedKana,
              expectedKanji: m.q.expectedKanji,
              reason: m.q.explanation,
              vocabId: m.q.vocabId,
              formKey: m.q.formKey,
            });
          } else {
            survivors.push({ ...m, yPercent: nextY });
          }
        }

        if (hitsTaken > 0) {
          setCombo(0);
          if (!unlimitedHp) {
            setHp((curr) => {
              const nextHp = Math.max(0, curr - hitsTaken);
              if (nextHp === 0) {
                setRunning(false);
                setGameOver(true);
                onComplete?.(score);
              }
              return nextHp;
            });
          }
        }
        return survivors;
      });
    }, 120);

    return () => window.clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, gameOver, score]);

  // Spawner interval
  useEffect(() => {
    if (!running || gameOver) return;
    const spawner = window.setInterval(() => {
      setMeteors((prev) => {
        if (prev.length < 3) {
          setTimeout(spawnMeteor, 10);
        }
        return prev;
      });
    }, 3400);
    return () => window.clearInterval(spawner);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, gameOver]);

  const handleFire = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || !running) return;
    const norm = normalizeJapaneseAnswer(inputVal);

    const hitIdx = meteors.findIndex(
      (m) =>
        normalizeJapaneseAnswer(m.q.expectedKana) === norm ||
        (m.q.expectedKanji && normalizeJapaneseAnswer(m.q.expectedKanji) === norm)
    );

    if (hitIdx >= 0) {
      const target = meteors[hitIdx];
      const nextCombo = combo + 1;
      const fever = nextCombo >= 5 ? 2 : 1;
      setCombo(nextCombo);
      setScore((s) => s + 1);
      addXp(12 * fever, nextCombo);
      recordSRSReview(target.q.vocabId, true);
      speakJapanese(target.q.expectedKana, progress.preferences.speechRate);
      setLastBlast(`⚡ 擊中！${target.q.expectedKanji || target.q.expectedKana}（+${12 * fever} XP）`);
      setMeteors((prev) => {
        const next = prev.filter((_, idx) => idx !== hitIdx);
        if (next.length === 0) setTimeout(spawnMeteor, 200);
        return next;
      });
      setInputVal('');
    } else {
      setCombo(0);
      setInputVal('');
    }
  };

  return (
    <div className="stationery-card p-6 md:p-8 min-h-[68vh] flex flex-col justify-between gap-4">
      {/* Arcade HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex items-center gap-3">
          <span className="text-base font-display font-bold flex items-center gap-1.5">
            👾 詞彙太空防衛戰
          </span>
          <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center gap-1">
            <Shield size={13} />{' '}
            {unlimitedHp ? '♾️ 無限血量' : `${'❤️'.repeat(hp)}${'🖤'.repeat(Math.max(0, 3 - hp))}`}
          </span>
          {running && unlimitedHp && (
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setGameOver(true);
                onComplete?.(score);
              }}
              className="px-2.5 py-1 rounded-lg bg-washi-100 dark:bg-ink-900 hover:text-vermilion-500"
            >
              結束結算
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-full bg-matcha-500/15 text-matcha-600 dark:text-matcha-500">
            擊落：{score}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center gap-1">
            <Flame size={13} /> 連擊 {combo}x {combo >= 5 && '🔥FEVER 2x!'}
          </span>
        </div>
      </div>

      {/* Radar Arena */}
      <div className="relative flex-1 min-h-[420px] md:min-h-[480px] rounded-2xl bg-gradient-to-b from-ink-900 via-[#1d2138] to-[#2b1f33] border-2 border-indigojp-500/40 overflow-hidden text-white">
        {/* Shield Line */}
        <div className="absolute bottom-8 inset-x-0 border-t-2 border-dashed border-cyan-400/50 flex justify-center">
          <span className="text-[10px] font-bold text-cyan-300/80 bg-ink-900/80 px-2 -mt-2.5 rounded">
            道場防線（唔好俾隕石撞落嚟！）
          </span>
        </div>

        {!running && (
          <div className="absolute inset-0 bg-ink-900/80 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-3 z-10">
            <div className="text-4xl">{gameOver ? '💥' : '🚀'}</div>
            <div className="text-xl font-display font-bold">
              {gameOver ? `防衛結束！總共擊落 ${score} 粒隕石` : '準備好守衛言葉道場未？'}
            </div>
            <p className="text-xs opacity-80 max-w-md">
              每粒跌落嚟嘅隕石都係你<strong>已學章節</strong>嘅詞彙或者活用題！直打羅馬字（自動轉平假名）按 Enter 發射雷射擊落佢，連擊 5 次啟動 FEVER 雙倍經驗！
            </p>
            <div className="flex items-center gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setUnlimitedHp(true)}
                className={`px-3.5 py-1.5 rounded-xl border transition-all ${
                  unlimitedHp
                    ? 'bg-matcha-500 text-white border-transparent'
                    : 'bg-white/10 border-white/20 text-white/80'
                }`}
              >
                ♾️ 無限血量（輕鬆長練）
              </button>
              <button
                type="button"
                onClick={() => setUnlimitedHp(false)}
                className={`px-3.5 py-1.5 rounded-xl border transition-all ${
                  !unlimitedHp
                    ? 'bg-rose-500 text-white border-transparent'
                    : 'bg-white/10 border-white/20 text-white/80'
                }`}
              >
                ❤️❤️❤️ 3 滴血（挑戰模式）
              </button>
            </div>
            <button
              onClick={startGame}
              className="px-6 py-2.5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm inline-flex items-center gap-2 shadow-arcade"
            >
              {gameOver ? <RotateCcw size={16} /> : <Play size={16} />}
              {gameOver ? '再守一次' : '開始太空防衛戰'}
            </button>
          </div>
        )}

        {/* Falling Meteors */}
        {meteors.map((m) => (
          <div
            key={m.uid}
            style={{ left: `${m.xPercent}%`, top: `${m.yPercent}%` }}
            className="absolute -translate-x-1/2 px-3 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-amber-400/60 shadow-lg max-w-[210px] text-center transition-all duration-100"
          >
            <div className="text-[10px] font-bold text-amber-300">
              {m.q.category === 'tense' ? '⚡ 活用隕石' : '☄️ 詞彙隕石'}
            </div>
            <div className="text-xs font-bold font-jp leading-snug mt-0.5">
              {m.q.prompt.replace(/^將「|」變成/g, ' ').slice(0, 32)}
            </div>
          </div>
        ))}
      </div>

      {lastBlast && (
        <div className="text-xs font-bold px-3 py-2 rounded-xl bg-washi-100 dark:bg-ink-900">
          {lastBlast}
        </div>
      )}

      {/* Laser Input Console */}
      <form onSubmit={handleFire} className="flex gap-2">
        <input
          ref={inputRef}
          value={inputVal}
          onChange={(e) => setInputVal(romajiToHiragana(e.target.value, false))}
          disabled={!running}
          placeholder="直打羅馬字（自動變平假名）發射雷射..."
          className="flex-1 px-4 py-3 rounded-xl border-2 border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 font-jp text-lg font-bold text-center focus:outline-none focus:border-vermilion-500"
        />
        <button
          type="submit"
          disabled={!running}
          className="px-5 py-3 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          <Zap size={16} /> 發射！
        </button>
      </form>
    </div>
  );
};

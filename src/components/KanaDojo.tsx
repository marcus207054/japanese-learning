import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Grid, Play, RotateCcw, Timer, Volume2, Zap } from 'lucide-react';
import { ALL_KANA, BASIC_KANA, DAKUTEN_KANA, YOON_KANA } from '../data/kanaData';
import { KanaChar } from '../types';
import { speakJapanese } from '../utils/speech';
import { useApp } from '../context/AppContext';

export const KanaDojo: React.FC = () => {
  const { progress, recordKanaHit, addMistake } = useApp();
  const [mode, setMode] = useState<'chart' | 'drill'>('chart');
  const [script, setScript] = useState<'hiragana' | 'katakana' | 'both'>('hiragana');
  const [group, setGroup] = useState<'basic' | 'dakuten' | 'yoon'>('basic');

  const [drillScript, setDrillScript] = useState<'hiragana' | 'katakana' | 'mixed'>('mixed');
  const [drillInputMode, setDrillInputMode] = useState<'typing' | 'choice'>('typing');
  const [drillRunning, setDrillRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentKana, setCurrentKana] = useState<KanaChar>(BASIC_KANA[0]);
  const [showKatakanaNow, setShowKatakanaNow] = useState(false);
  const [typedRomaji, setTypedRomaji] = useState('');
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [lastAnswerInfo, setLastAnswerInfo] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  const chartList = useMemo(() => {
    if (group === 'basic') return BASIC_KANA;
    if (group === 'dakuten') return DAKUTEN_KANA;
    return YOON_KANA;
  }, [group]);

  const drillPool = useMemo(() => {
    if (group === 'basic') return BASIC_KANA;
    if (group === 'dakuten') return [...BASIC_KANA, ...DAKUTEN_KANA];
    return ALL_KANA;
  }, [group]);

  const pickNextKana = () => {
    const next = drillPool[Math.floor(Math.random() * drillPool.length)];
    setCurrentKana(next);
    setShowKatakanaNow(
      drillScript === 'katakana' ? true : drillScript === 'hiragana' ? false : Math.random() > 0.5
    );
    setTypedRomaji('');
  };

  const choiceOptions = useMemo(() => {
    const set = new Set<string>([currentKana.romaji]);
    while (set.size < 4) {
      const rand = drillPool[Math.floor(Math.random() * drillPool.length)].romaji;
      set.add(rand);
    }
    return Array.from(set).sort(() => Math.random() - 0.5);
  }, [currentKana, drillPool]);

  useEffect(() => {
    if (!drillRunning) return;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setDrillRunning(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [drillRunning]);

  const startDrill = () => {
    setScore(0);
    setAttempts(0);
    setCombo(0);
    setTimeLeft(60);
    setFeedback('idle');
    setLastAnswerInfo('');
    setDrillRunning(true);
    pickNextKana();
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const evaluateAnswer = (ans: string) => {
    const cleaned = ans.trim().toLowerCase();
    if (!cleaned) return;
    const accepted = new Set([currentKana.romaji]);
    if (currentKana.romaji === 'shi') accepted.add('si');
    if (currentKana.romaji === 'chi') accepted.add('ti');
    if (currentKana.romaji === 'tsu') accepted.add('tu');
    if (currentKana.romaji === 'fu') accepted.add('hu');
    if (currentKana.romaji === 'ji') accepted.add('zi');
    if (currentKana.romaji === 'wo') accepted.add('o');

    const isCorrect = accepted.has(cleaned);
    setAttempts((a) => a + 1);
    const displayedChar = showKatakanaNow ? currentKana.katakana : currentKana.hiragana;

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 1);
      setFeedback('correct');
      setLastAnswerInfo(`答啱！${displayedChar} = ${currentKana.romaji}`);
      speakJapanese(currentKana.hiragana, progress.preferences.speechRate);
      recordKanaHit(true, nextCombo);
      pickNextKana();
    } else {
      setCombo(0);
      setFeedback('wrong');
      setLastAnswerInfo(`爭啲！${displayedChar} 讀「${currentKana.romaji}」（唔係 "${cleaned}"）`);
      recordKanaHit(false, 0);
      addMistake({
        id: `kana-${displayedChar}`,
        kind: 'kana',
        prompt: `「${displayedChar}」嘅羅馬拼音係咩？`,
        expected: currentKana.romaji,
        lastUserAnswer: cleaned,
        reason: `${currentKana.hiragana} / ${currentKana.katakana} 讀做「${currentKana.romaji}」。`,
      });
      setTypedRomaji('');
    }
  };

  return (
    <div className="space-y-6 animate-pop">
      <div className="stationery-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Grid className="text-orange-500" size={24} />
            50音（假名）復習道場
          </h1>
          <p className="text-sm text-ink-700/80 dark:text-washi-300/80 mt-1">
            撳任何一個假名即刻聽真人日文發音，或者開「60秒極速挑戰」鍛鍊閱讀反應速度！
          </p>
        </div>

        <div className="flex bg-washi-100 dark:bg-ink-900 p-1 rounded-xl border border-washi-200 dark:border-ink-700 shrink-0">
          <button
            onClick={() => setMode('chart')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              mode === 'chart'
                ? 'bg-white dark:bg-ink-800 shadow text-vermilion-500'
                : 'text-ink-700 dark:text-washi-300'
            }`}
          >
            互動發音表
          </button>
          <button
            onClick={() => setMode('drill')}
            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-all ${
              mode === 'drill'
                ? 'bg-vermilion-500 text-white shadow'
                : 'text-ink-700 dark:text-washi-300'
            }`}
          >
            <Zap size={15} />
            60秒極速挑戰
          </button>
        </div>
      </div>

      {mode === 'chart' ? (
        <div className="stationery-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {([
                { id: 'basic', label: `清音 (${BASIC_KANA.length})` },
                { id: 'dakuten', label: `濁音・半濁音 (${DAKUTEN_KANA.length})` },
                { id: 'yoon', label: `拗音組合 (${YOON_KANA.length})` },
              ] as const).map((g) => (
                <button
                  key={g.id}
                  onClick={() => setGroup(g.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    group === g.id
                      ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                      : 'bg-washi-50 dark:bg-ink-900 border-washi-200 dark:border-ink-700'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5">
              {([
                { id: 'hiragana', label: '平假名' },
                { id: 'katakana', label: '片假名' },
                { id: 'both', label: '對照顯示' },
              ] as const).map((s) => (
                <button
                  key={s.id}
                  onClick={() => setScript(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    script === s.id
                      ? 'border-vermilion-500 text-vermilion-500 bg-vermilion-500/10'
                      : 'border-washi-200 dark:border-ink-700'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid gap-2.5 ${
              group === 'yoon'
                ? 'grid-cols-3 sm:grid-cols-6'
                : 'grid-cols-5 sm:grid-cols-5 md:grid-cols-10'
            }`}
          >
            {chartList.map((k) => (
              <button
                key={`${k.hiragana}-${k.romaji}`}
                onClick={() => speakJapanese(k.hiragana, progress.preferences.speechRate)}
                className="group p-3 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 hover:border-vermilion-500 hover:bg-vermilion-500/5 transition-all flex flex-col items-center justify-center relative"
              >
                <Volume2
                  size={12}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-60 text-vermilion-500 transition-opacity"
                />
                {script === 'both' ? (
                  <div className="font-jp font-bold text-xl flex items-baseline gap-1">
                    <span>{k.hiragana}</span>
                    <span className="text-sm opacity-60">{k.katakana}</span>
                  </div>
                ) : (
                  <div className="font-jp font-bold text-2xl">
                    {script === 'hiragana' ? k.hiragana : k.katakana}
                  </div>
                )}
                <div className="text-xs font-mono font-semibold text-vermilion-600 dark:text-vermilion-500 mt-1">
                  {k.romaji}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="stationery-card p-6 md:p-8 max-w-2xl mx-auto space-y-6">
          {!drillRunning && (
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-washi-200 dark:border-ink-700">
              <div className="flex items-center gap-2 text-xs font-bold">
                <span>題庫：</span>
                {([
                  { id: 'hiragana', label: '平假名' },
                  { id: 'katakana', label: '片假名' },
                  { id: 'mixed', label: '混合考' },
                ] as const).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setDrillScript(s.id)}
                    className={`px-2.5 py-1 rounded-lg ${
                      drillScript === s.id
                        ? 'bg-vermilion-500 text-white'
                        : 'bg-washi-100 dark:bg-ink-900'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span>模式：</span>
                {([
                  { id: 'typing', label: '打羅馬字' },
                  { id: 'choice', label: '四選一快撳' },
                ] as const).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setDrillInputMode(m.id)}
                    className={`px-2.5 py-1 rounded-lg ${
                      drillInputMode === m.id
                        ? 'bg-indigojp-500 text-white'
                        : 'bg-washi-100 dark:bg-ink-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-washi-100 dark:bg-ink-900">
              <div className="text-[11px] font-bold opacity-70 flex items-center justify-center gap-1">
                <Timer size={13} /> 剩餘時間
              </div>
              <div className={`text-2xl font-display font-bold ${timeLeft <= 10 && drillRunning ? 'text-vermilion-500 animate-pulse' : ''}`}>
                {timeLeft}秒
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-washi-100 dark:bg-ink-900">
              <div className="text-[11px] font-bold opacity-70">答啱數</div>
              <div className="text-2xl font-display font-bold text-matcha-600 dark:text-matcha-500">
                {score}
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-washi-100 dark:bg-ink-900">
              <div className="text-[11px] font-bold opacity-70 flex items-center justify-center gap-1">
                <Flame size={13} className="text-orange-500" /> 連擊
              </div>
              <div className="text-2xl font-display font-bold text-orange-500">
                {combo}x
              </div>
            </div>
          </div>

          {!drillRunning ? (
            <div className="text-center py-6 space-y-4">
              {attempts > 0 ? (
                <div className="space-y-2">
                  <div className="text-3xl font-display font-bold text-vermilion-500">
                    時間到！答中 {score} 個！
                  </div>
                  <p className="text-sm opacity-80">
                    準確率：{Math.round((score / Math.max(1, attempts)) * 100)}% · 答錯嘅假名已經自動加入錯題庫！
                  </p>
                </div>
              ) : (
                <p className="text-sm opacity-80">
                  限時 60 秒！愈快讀出假名、連擊愈高，經驗值加成愈多！
                </p>
              )}
              <button
                onClick={startDrill}
                className="px-6 py-3 rounded-2xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold inline-flex items-center gap-2 shadow-arcade"
              >
                {attempts > 0 ? <RotateCcw size={18} /> : <Play size={18} />}
                {attempts > 0 ? '再玩一局' : '開始 60 秒衝刺'}
              </button>
            </div>
          ) : (
            <div className="space-y-5 text-center">
              <div
                className={`py-8 rounded-3xl border-2 transition-all ${
                  feedback === 'wrong'
                    ? 'border-rose-500 bg-rose-500/5 animate-shake'
                    : feedback === 'correct'
                    ? 'border-matcha-500 bg-matcha-500/5'
                    : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900'
                }`}
              >
                <div className="text-xs font-bold tracking-wider opacity-60 mb-2">
                  {showKatakanaNow ? '片假名' : '平假名'}
                </div>
                <div className="text-7xl font-jp font-black">
                  {showKatakanaNow ? currentKana.katakana : currentKana.hiragana}
                </div>
              </div>

              {lastAnswerInfo && (
                <div
                  className={`text-xs font-bold ${
                    feedback === 'wrong' ? 'text-rose-500' : 'text-matcha-600 dark:text-matcha-500'
                  }`}
                >
                  {lastAnswerInfo}
                </div>
              )}

              {drillInputMode === 'typing' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    evaluateAnswer(typedRomaji);
                  }}
                  className="flex gap-2 max-w-sm mx-auto"
                >
                  <input
                    ref={inputRef}
                    value={typedRomaji}
                    onChange={(e) => setTypedRomaji(e.target.value)}
                    placeholder="輸入羅馬拼音（如 ka, shi, kya）..."
                    autoFocus
                    className="flex-1 px-4 py-3 rounded-xl border-2 border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-center font-mono text-lg font-bold focus:outline-none focus:border-vermilion-500"
                  />
                  <button
                    type="submit"
                    className="px-5 py-3 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold"
                  >
                    確定
                  </button>
                </form>
              ) : (
                <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                  {choiceOptions.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => evaluateAnswer(opt)}
                      className="py-3.5 rounded-2xl border-2 border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-vermilion-500 font-mono text-lg font-bold transition-all active:scale-95"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

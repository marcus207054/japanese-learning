import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Columns2,
  Flame,
  Grid,
  Play,
  Plus,
  RotateCcw,
  Search,
  Timer,
  Trash2,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { ALL_KANA, BASIC_KANA, DAKUTEN_KANA, YOON_KANA } from '../data/kanaData';
import { KanaChar } from '../types';
import { speakJapanese } from '../utils/speech';
import { useApp } from '../context/AppContext';

const KANA_VISUAL_TIPS: Record<string, string> = {
  し: '片假名 シ：兩點「上下排」，長畫由下往上挑（似笑臉往上看）',
  つ: '片假名 ツ：兩點「左右排」，長畫由上往下掃（發音似 tsu）',
  そ: '片假名 ソ：一點較企身，長畫由上往下掃',
  ん: '片假名 ン：一點較橫平，長畫由下往上挑',
  ぬ: '平假名「ぬ」尾端有個小圈（似「奴」）；「め」尾端冇圈',
  め: '平假名「め」尾端冇打圈（似「女」）；「ぬ」尾端有圈',
  わ: '「わ」右邊圓圓地向內彎，冇翹亦冇打圈',
  れ: '「れ」右邊向外翹起',
  ね: '「ね」右邊尾端有打圈',
  は: '「は」只有一條橫畫＋尾端打圈',
  ほ: '「ほ」有兩條橫畫＋尾端打圈（注意豎畫唔穿頂）',
  ま: '「ま」兩條橫畫且豎畫穿頂＋尾端打圈',
  る: '「る」尾端有打圈（似拎住粒珠）',
  ろ: '「ろ」尾端冇打圈（似數字 3）',
  さ: '「さ」只有一條橫畫；「き」有兩條橫畫',
  き: '「き」有兩條橫畫；「さ」只有一條橫畫',
  あ: '「あ」中間似「の」穿過，冇右上角一點',
  お: '「お」右上角有一點，一筆連貫',
  く: '片假名 ク：左上只有一撇，冇頂蓋',
  け: '片假名 ケ：三畫，似「介」嘅右邊',
  た: '片假名 タ：中間多一點（似「夕」）',
  わ_k: '片假名 ワ：頂部平直，左邊一短豎',
  う: '片假名 ウ：頂部中間多一豎（似寶蓋頭）',
  あ_k: '片假名 ア：橫折＋中間撇落嚟',
  ま_k: '片假名 マ：橫折＋下面加一點（似「マ」）',
  す: '發音清音 su，嘴唇唔好太圓',
  ず: '發音濁音 zu（同 づ 同音，日常絕大多數用 ず）',
  づ: '發音濁音 zu（主要用於連濁，如 つづく）',
};

const COMPARE_PRESETS: Array<{ label: string; kana: string[] }> = [
  { label: 'シ・ツ・ソ・ン（片假名大魔王）', kana: ['し', 'つ', 'そ', 'ん'] },
  { label: 'ぬ・め・あ・お（打圈混淆）', kana: ['ぬ', 'め', 'あ', 'お'] },
  { label: 'わ・れ・ね（三胞胎）', kana: ['わ', 'れ', 'ね'] },
  { label: 'は・ほ・ま（橫畫混淆）', kana: ['は', 'ほ', 'ま'] },
  { label: 'る・ろ（尾圈對比）', kana: ['る', 'ろ'] },
  { label: 'さ・き・ち（筆畫對比）', kana: ['さ', 'き', 'ち'] },
  { label: 'ク・ケ・タ・ワ・ウ（片假名斜角）', kana: ['く', 'け', 'た', 'わ', 'う'] },
  { label: 'つ・す・づ・ず（發音對比）', kana: ['つ', 'す', 'づ', 'ず'] },
];

export const KanaDojo: React.FC = () => {
  const { progress, recordKanaHit, addMistake } = useApp();
  const [mode, setMode] = useState<'chart' | 'drill'>('chart');
  const [script, setScript] = useState<'hiragana' | 'katakana' | 'both'>('hiragana');
  const [group, setGroup] = useState<'basic' | 'dakuten' | 'yoon'>('basic');

  // Kana Comparison Workbench state (defaults to classic シ・ツ・ソ・ン pair)
  const [compareIds, setCompareIds] = useState<string[]>(['し', 'つ', 'そ', 'ん']);
  const [compareQuery, setCompareQuery] = useState('');
  const [chartPickMode, setChartPickMode] = useState(false);
  const [playingCompareId, setPlayingCompareId] = useState<string | null>(null);
  const [tappedKana, setTappedKana] = useState<string | null>(null);
  const comparePlayRunRef = useRef(0);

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

  const kanaByHiragana = useMemo(() => {
    const map = new Map<string, KanaChar>();
    for (const k of ALL_KANA) map.set(k.hiragana, k);
    return map;
  }, []);

  const comparedKana = useMemo(
    () =>
      compareIds
        .map((id) => kanaByHiragana.get(id))
        .filter((k): k is KanaChar => Boolean(k)),
    [compareIds, kanaByHiragana]
  );

  const compareSearchMatches = useMemo(() => {
    const q = compareQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_KANA.filter(
      (k) =>
        k.hiragana.includes(q) ||
        k.katakana.includes(q) ||
        k.romaji.toLowerCase().includes(q) ||
        k.row.toLowerCase().includes(q)
    ).slice(0, 12);
  }, [compareQuery]);

  const toggleCompareKana = (hiragana: string) => {
    setCompareIds((prev) =>
      prev.includes(hiragana) ? prev.filter((id) => id !== hiragana) : [...prev, hiragana]
    );
  };

  const playComparedSequentially = () => {
    if (comparedKana.length === 0) return;
    const runId = ++comparePlayRunRef.current;
    comparedKana.forEach((k, i) => {
      window.setTimeout(() => {
        if (comparePlayRunRef.current !== runId) return;
        setPlayingCompareId(k.hiragana);
        speakJapanese(k.hiragana, progress.preferences.speechRate);
        if (i === comparedKana.length - 1) {
          window.setTimeout(() => {
            if (comparePlayRunRef.current === runId) setPlayingCompareId(null);
          }, 900);
        }
      }, i * 1050);
    });
  };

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
        <div className="space-y-6">
          <div className="stationery-card p-4 sm:p-6 space-y-5">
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

              <div className="flex flex-wrap items-center gap-1.5">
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

                <button
                  type="button"
                  onClick={() => setChartPickMode((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1 transition-all ${
                    chartPickMode
                      ? 'bg-indigojp-500 text-white border-indigojp-500 shadow-sm'
                      : 'border-indigojp-500/40 text-indigojp-600 dark:text-indigo-300 bg-indigojp-500/10 hover:bg-indigojp-500/20'
                  }`}
                >
                  <Columns2 size={13} />
                  {chartPickMode ? '✓ 點選加入對比中' : '點圖加入對比'}
                </button>
              </div>
            </div>

            {chartPickMode && (
              <div className="text-xs font-bold text-indigojp-600 dark:text-indigo-300 bg-indigojp-500/10 border border-indigojp-500/30 rounded-xl px-3.5 py-2">
                👆 直接撳下面任何假名即可加入／移除對比列表（同時播發音），睇落下面「相似假名對比工作台」就會並排顯示！
              </div>
            )}

            <div
              key={`${group}-${script}`}
              className={`grid gap-2.5 animate-tab-in ${
                group === 'yoon'
                  ? 'grid-cols-3 sm:grid-cols-6'
                  : 'grid-cols-5 sm:grid-cols-5 md:grid-cols-10'
              }`}
            >
              {chartList.map((k) => {
                const isSelected = compareIds.includes(k.hiragana);
                const isTapped = tappedKana === k.hiragana;
                return (
                  <button
                    key={`${k.hiragana}-${k.romaji}`}
                    onClick={() => {
                      speakJapanese(k.hiragana, progress.preferences.speechRate);
                      setTappedKana(k.hiragana);
                      window.setTimeout(() => {
                        setTappedKana((curr) => (curr === k.hiragana ? null : curr));
                      }, 320);
                      if (chartPickMode) toggleCompareKana(k.hiragana);
                    }}
                    className={`group p-3 rounded-2xl border transition-all duration-150 hover:-translate-y-1 hover:shadow-md active:scale-90 flex flex-col items-center justify-center relative ${
                      isTapped ? 'animate-pop ring-2 ring-vermilion-500/60' : ''
                    } ${
                      isSelected && chartPickMode
                        ? 'bg-indigojp-500/15 border-indigojp-500 ring-2 ring-indigojp-500/30'
                        : 'bg-washi-50 dark:bg-ink-900 border-washi-200 dark:border-ink-700 hover:border-vermilion-500 hover:bg-vermilion-500/5'
                    }`}
                  >
                    {isSelected ? (
                      <span
                        title="已加入對比列表"
                        className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-indigojp-500 text-white flex items-center justify-center"
                      >
                        <Check size={10} />
                      </span>
                    ) : (
                      <Volume2
                        size={12}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-60 text-vermilion-500 transition-opacity"
                      />
                    )}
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
                );
              })}
            </div>
          </div>

          {/* =============================================================== */}
          {/* KANA COMPARATOR WORKBENCH (Sound & Appearance Side-by-Side)     */}
          {/* =============================================================== */}
          <div className="stationery-card p-4 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-display font-bold flex items-center gap-2">
                  <Columns2 className="text-indigojp-500" size={20} />
                  相似假名對比工作台（發音・字形並排比較）
                </h2>
                <p className="text-xs text-ink-700/75 dark:text-washi-300/75 mt-0.5">
                  自由輸入羅馬字／假名加入任意符號，或者喺上面開啟「點圖加入對比」，並排比較平片假名外形同輪流聽發音！
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={comparedKana.length === 0}
                  onClick={playComparedSequentially}
                  className="px-3.5 py-2 rounded-xl bg-indigojp-500 hover:bg-indigojp-600 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Volume2 size={14} /> 輪流連播對比（{comparedKana.length}個）
                </button>
                <button
                  type="button"
                  disabled={comparedKana.length === 0}
                  onClick={() => {
                    comparePlayRunRef.current++;
                    setPlayingCompareId(null);
                    setCompareIds([]);
                  }}
                  className="px-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 text-xs font-bold opacity-75 hover:opacity-100 hover:border-rose-500 hover:text-rose-500 disabled:opacity-35 inline-flex items-center gap-1"
                >
                  <Trash2 size={13} /> 清空
                </button>
              </div>
            </div>

            {/* Type-to-Add Search Box */}
            <div className="space-y-2.5">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  value={compareQuery}
                  onChange={(e) => setCompareQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && compareSearchMatches.length > 0) {
                      e.preventDefault();
                      const first = compareSearchMatches[0];
                      if (!compareIds.includes(first.hiragana)) {
                        toggleCompareKana(first.hiragana);
                      }
                      speakJapanese(first.hiragana, progress.preferences.speechRate);
                      setCompareQuery('');
                    }
                  }}
                  placeholder="輸入羅馬字、平假名或片假名搜尋加入（例：shi, tsu, so, n, nu, me, シ, ツ）..."
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 text-sm focus:outline-none focus:border-indigojp-500"
                />
                {compareQuery && (
                  <button
                    type="button"
                    onClick={() => setCompareQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Search Match Chips */}
              {compareQuery.trim() && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {compareSearchMatches.length === 0 ? (
                    <span className="text-xs opacity-60">搵唔到「{compareQuery}」對應嘅假名</span>
                  ) : (
                    compareSearchMatches.map((k) => {
                      const already = compareIds.includes(k.hiragana);
                      return (
                        <button
                          key={`match-${k.hiragana}`}
                          type="button"
                          onClick={() => {
                            toggleCompareKana(k.hiragana);
                            speakJapanese(k.hiragana, progress.preferences.speechRate);
                          }}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                            already
                              ? 'bg-indigojp-500 text-white border-indigojp-500'
                              : 'bg-white dark:bg-ink-800 border-washi-200 dark:border-ink-700 hover:border-indigojp-500'
                          }`}
                        >
                          {already ? <Check size={12} /> : <Plus size={12} />}
                          <span className="font-jp text-sm">
                            {k.hiragana} / {k.katakana}
                          </span>
                          <span className="font-mono opacity-80">{k.romaji}</span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}

              {/* Classic Look-Alike / Sound-Alike Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold opacity-65">經典易混淆組：</span>
                {COMPARE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setCompareIds(preset.kana)}
                    className="px-2.5 py-1 rounded-lg border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 hover:border-vermilion-500 hover:text-vermilion-500 text-[11px] font-bold transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Symbols Side-by-Side Comparison Grid */}
            {comparedKana.length === 0 ? (
              <div className="p-8 rounded-2xl border-2 border-dashed border-washi-200 dark:border-ink-700 text-center space-y-1.5 opacity-70">
                <div className="text-2xl">🔍</div>
                <div className="text-sm font-bold">仲未揀任何假名</div>
                <div className="text-xs">
                  喺上面搜尋框輸入羅馬字（例如 <code>shi</code>、<code>tsu</code>），或者直接撳一組「經典易混淆組」開始對比！
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {comparedKana.map((k) => {
                  const isPlaying = playingCompareId === k.hiragana;
                  const tip = KANA_VISUAL_TIPS[k.hiragana];
                  const groupLabel =
                    k.group === 'basic' ? '清音' : k.group === 'dakuten' ? '濁音・半濁音' : '拗音';

                  return (
                    <div
                      key={`cmp-${k.hiragana}`}
                      className={`relative p-4 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 ${
                        isPlaying
                          ? 'border-vermilion-500 bg-vermilion-500/10 shadow-md scale-[1.01]'
                          : 'border-washi-200 dark:border-ink-700 bg-washi-50/80 dark:bg-ink-900/80'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleCompareKana(k.hiragana)}
                        title="從對比列表移除"
                        className="absolute top-2.5 right-2.5 p-1 rounded-lg opacity-50 hover:opacity-100 hover:bg-washi-200 dark:hover:bg-ink-700"
                      >
                        <X size={14} />
                      </button>

                      <div className="flex items-center gap-1.5 text-[10px] font-bold">
                        <span className="px-2 py-0.5 rounded-full bg-indigojp-500/15 text-indigojp-600 dark:text-indigo-300">
                          {groupLabel}
                        </span>
                        <span className="opacity-65">{k.row}行</span>
                      </div>

                      {/* Giant Side-by-Side Hiragana & Katakana Appearance Boxes */}
                      <div className="grid grid-cols-2 gap-2 text-center">
                        <div className="p-2.5 rounded-xl bg-white dark:bg-ink-800 border border-dashed border-washi-300 dark:border-ink-600">
                          <div className="text-[10px] font-bold opacity-55">平假名</div>
                          <div className="font-jp font-black text-4xl sm:text-5xl leading-tight mt-1">
                            {k.hiragana}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white dark:bg-ink-800 border border-dashed border-washi-300 dark:border-ink-600">
                          <div className="text-[10px] font-bold opacity-55">片假名</div>
                          <div className="font-jp font-black text-4xl sm:text-5xl leading-tight mt-1 text-indigojp-600 dark:text-indigo-300">
                            {k.katakana}
                          </div>
                        </div>
                      </div>

                      {/* Romaji + Audio Button */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-mono font-black text-lg text-vermilion-600 dark:text-vermilion-400">
                          /{k.romaji}/
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPlayingCompareId(k.hiragana);
                            speakJapanese(k.hiragana, progress.preferences.speechRate);
                            window.setTimeout(() => setPlayingCompareId(null), 800);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Volume2 size={13} /> 聽發音
                        </button>
                      </div>

                      {/* Visual / Memory Distinction Tip */}
                      {tip && (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] leading-relaxed text-amber-900 dark:text-amber-200">
                          💡 {tip}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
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

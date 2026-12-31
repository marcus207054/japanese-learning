import React, { useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { ConjugationFormKey, PartOfSpeech } from '../types';
import { conjugateWord, getApplicableForms } from '../utils/conjugationEngine';
import { speakJapanese } from '../utils/speech';
import { useApp } from '../context/AppContext';

interface DemoWord {
  label: string;
  kanji: string;
  hiragana: string;
  meaning: string;
  pos: PartOfSpeech;
  minChapter: number;
}

const DEMO_WORDS: DemoWord[] = [
  { label: '五段動詞', kanji: '行く', hiragana: 'いく', meaning: '去', pos: 'godan', minChapter: 1 },
  { label: '五段（む）', kanji: '飲む', hiragana: 'のむ', meaning: '飲', pos: 'godan', minChapter: 1 },
  { label: '一段動詞', kanji: '食べる', hiragana: 'たべる', meaning: '食', pos: 'ichidan', minChapter: 1 },
  { label: '不規則（する）', kanji: '勉強する', hiragana: 'べんきょうする', meaning: '溫習', pos: 'irregular', minChapter: 1 },
  { label: '不規則（来る）', kanji: '来る', hiragana: 'くる', meaning: '嚟', pos: 'irregular', minChapter: 1 },
  { label: 'い形容詞', kanji: '高い', hiragana: 'たかい', meaning: '貴／高', pos: 'i-adj', minChapter: 4 },
  { label: 'な形容詞', kanji: '静か', hiragana: 'しずか', meaning: '安靜', pos: 'na-adj', minChapter: 5 },
];

interface ConjugationAnimatorProps {
  formKey: ConjugationFormKey;
  chapterOrder?: number;
}

/**
 * 🎬 動詞／形容詞時態變形互動動畫器
 * 3 步驟逐格展示：
 * ① 拆解原形（詞幹 ＋ 詞尾）→ ② 詞尾變音／去る → ③ 新接尾磁力拼合 ＋ 真人發音！
 */
export const ConjugationAnimator: React.FC<ConjugationAnimatorProps> = ({
  formKey,
  chapterOrder,
}) => {
  const { progress } = useApp();

  const availableDemos = useMemo(() => {
    return DEMO_WORDS.filter((d) => {
      if (chapterOrder !== undefined && d.minChapter > chapterOrder) return false;
      return getApplicableForms(d.pos).includes(formKey);
    });
  }, [formKey, chapterOrder]);

  const [demoIdx, setDemoIdx] = useState(0);
  const [step, setStep] = useState<0 | 1 | 2>(2); // 0=base, 1=morph, 2=snapped final
  const [playing, setPlaying] = useState(false);

  const safeIdx = demoIdx < availableDemos.length ? demoIdx : 0;
  const demo = availableDemos[safeIdx];

  const conj = useMemo(() => {
    if (!demo) return null;
    return conjugateWord(
      { kanji: demo.kanji, hiragana: demo.hiragana, pos: demo.pos },
      formKey
    );
  }, [demo, formKey]);

  const playAnimation = () => {
    setPlaying(true);
    setStep(0);
  };

  useEffect(() => {
    if (!playing) return;
    if (step === 0) {
      const t = window.setTimeout(() => setStep(1), 850);
      return () => window.clearTimeout(t);
    }
    if (step === 1) {
      const t = window.setTimeout(() => {
        setStep(2);
        setPlaying(false);
        if (conj && progress.preferences.includeListening !== false) {
          speakJapanese(conj.fullKana, progress.preferences.speechRate);
        }
      }, 950);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [playing, step, conj, progress.preferences.includeListening, progress.preferences.speechRate]);

  if (!demo || !conj || formKey === 'dictionary') return null;

  // Split base hiragana into stem + tail for clear visual morphing
  const baseChars = Array.from(demo.hiragana);
  const tailLen = demo.pos === 'irregular' ? (demo.hiragana.endsWith('する') ? 2 : baseChars.length) : demo.pos === 'na-adj' ? 0 : 1;
  const baseStem = tailLen > 0 ? baseChars.slice(0, baseChars.length - tailLen).join('') : demo.hiragana;
  const baseTail = tailLen > 0 ? baseChars.slice(baseChars.length - tailLen).join('') : '';

  const stepLabels = ['① 原形拆解', '② 詞尾變形', '③ 拼合完成'];

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-amber-50/70 dark:from-indigo-950/35 dark:via-ink-900 dark:to-amber-950/25 border border-indigojp-500/30 space-y-3.5">
      {/* Top Bar: Group Selector + Play Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-black text-indigojp-600 dark:text-indigo-300 inline-flex items-center gap-1 mr-1">
            <Sparkles size={13} /> 變形動畫演示：
          </span>
          {availableDemos.map((d, i) => (
            <button
              key={`${d.label}-${d.kanji}`}
              type="button"
              onClick={() => {
                setDemoIdx(i);
                setPlaying(true);
                setStep(0);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                i === safeIdx
                  ? 'bg-indigojp-500 text-white border-indigojp-500 shadow-sm'
                  : 'bg-white/80 dark:bg-ink-800 border-washi-200 dark:border-ink-700 hover:border-indigojp-500'
              }`}
            >
              {d.label}（{d.kanji}）
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={playAnimation}
            className="px-3 py-1.5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm"
          >
            {playing ? <RotateCcw size={13} className="animate-spin" /> : <Play size={13} />}
            {playing ? '播放中...' : '重播動畫'}
          </button>
          <button
            type="button"
            onClick={() => speakJapanese(conj.fullKana, progress.preferences.speechRate)}
            className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-ink-800 border border-washi-200 dark:border-ink-700 hover:border-indigojp-500 text-xs font-bold inline-flex items-center gap-1"
            title="聽變形後發音"
          >
            <Volume2 size={13} className="text-indigojp-500" /> 發音
          </button>
        </div>
      </div>

      {/* Step Progress Pills */}
      <div className="flex items-center justify-center gap-2 text-[11px] font-bold">
        {stepLabels.map((lbl, idx) => (
          <button
            key={lbl}
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep(idx as 0 | 1 | 2);
            }}
            className={`px-2.5 py-0.5 rounded-full transition-all ${
              step === idx
                ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 scale-105'
                : step > idx
                ? 'bg-matcha-500/15 text-matcha-700 dark:text-matcha-300'
                : 'bg-washi-200/70 dark:bg-ink-800 opacity-55'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* Visual Animated Stage */}
      <div className="min-h-[104px] p-4 rounded-xl bg-white/90 dark:bg-ink-800/90 border border-washi-200 dark:border-ink-700 flex flex-col items-center justify-center gap-2.5 overflow-hidden">
        {step === 0 && (
          <div key={`s0-${demo.kanji}`} className="flex items-center justify-center gap-1.5 animate-pop">
            {baseStem && (
              <span className="px-3.5 py-2 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 font-jp font-black text-2xl sm:text-3xl border-2 border-indigo-300 dark:border-indigo-700">
                {baseStem}
              </span>
            )}
            {baseTail && (
              <span className="px-3.5 py-2 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 font-jp font-black text-2xl sm:text-3xl border-2 border-amber-400 animate-pulse">
                {baseTail}
              </span>
            )}
            <span className="ml-2 text-xs font-bold opacity-70">
              （{demo.kanji} · {demo.meaning}）
            </span>
          </div>
        )}

        {step === 1 && (
          <div key={`s1-${demo.kanji}`} className="flex flex-wrap items-center justify-center gap-2">
            {baseStem && (
              <span className="px-3.5 py-2 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 font-jp font-black text-2xl sm:text-3xl border-2 border-indigo-300 dark:border-indigo-700">
                {baseStem}
              </span>
            )}
            {baseTail && (
              <span className="px-3 py-1.5 rounded-xl bg-rose-100 dark:bg-rose-900/40 text-rose-500 font-jp font-black text-xl sm:text-2xl line-through border border-rose-300 animate-tile-drop">
                {baseTail}
              </span>
            )}
            <span className="text-vermilion-500 font-black text-xl">➔</span>
            <span className="px-3.5 py-2 rounded-xl bg-vermilion-500 text-white font-jp font-black text-2xl sm:text-3xl shadow-md animate-tile-morph">
              +{conj.endingKana}
            </span>
          </div>
        )}

        {step === 2 && (
          <div key={`s2-${demo.kanji}`} className="flex flex-col items-center gap-1.5">
            <div className="flex items-center justify-center gap-1">
              {conj.stemKana && (
                <span className="px-3.5 py-2 rounded-l-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-200 font-jp font-black text-2xl sm:text-3xl border-2 border-indigo-300 dark:border-indigo-700">
                  {conj.stemKana}
                </span>
              )}
              <span
                className={`px-3.5 py-2 ${
                  conj.stemKana ? 'rounded-r-xl' : 'rounded-xl'
                } bg-vermilion-500 text-white font-jp font-black text-2xl sm:text-3xl border-2 border-vermilion-600 shadow-md animate-tile-snap`}
              >
                {conj.endingKana}
              </span>
            </div>
            <div className="text-xs font-bold text-matcha-700 dark:text-matcha-400 font-jp">
              完成：{conj.fullKanji}（{conj.fullKana}）
            </div>
          </div>
        )}

        <div className="text-[11px] opacity-75 text-center leading-relaxed max-w-lg">
          {step === 0
            ? `原形「${demo.kanji}（${demo.hiragana}）」：左邊係固定詞幹，右邊黃色方塊係準備變形嘅詞尾！`
            : step === 1
            ? `詞尾「${baseTail || '詞幹'}」進行變音／脫落，準備接上新詞尾「${conj.endingKana}」！`
            : conj.explanation}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { GrammarPoint } from '../types';
import { speakJapanese } from '../utils/speech';
import { useApp } from '../context/AppContext';

const KEY_GRAMMAR_TOKENS = [
  'ではありません',
  'じゃありません',
  'かもしれません',
  'ことになりました',
  'ことにしました',
  'ようになりました',
  'てはいけません',
  'てもいいですか',
  'ないでください',
  'たことがあります',
  'と言っていました',
  'と思っています',
  'てくれました',
  'てもらいました',
  'てあげました',
  'てしまいました',
  'ておきます',
  'てあります',
  'てみたいです',
  'てください',
  'ています',
  'と思います',
  'かどうか',
  'のほうが',
  'の中で',
  'が一番',
  'そうです',
  'ようです',
  'みたいです',
  'はずです',
  'ながら',
  'ために',
  'やすい',
  'にくい',
  'すぎる',
  '前に',
  'てから',
  'たり',
  'のが',
  'のに',
  'ので',
  'けど',
  'から',
  'まで',
  'より',
  'なら',
  'たら',
  'です',
  'ます',
  'ません',
  'ました',
  'は',
  'が',
  'を',
  'に',
  'で',
  'へ',
  'の',
  'と',
  'か',
];

interface SentenceSegment {
  text: string;
  highlight: boolean;
}

/**
 * Splits a Japanese sentence into readable chunks, highlighting core particles & grammar endings
 */
function segmentSentence(sentence: string): SentenceSegment[] {
  const clean = sentence.replace(/[。．！？]/g, '').trim();
  if (!clean) return [];

  const segments: SentenceSegment[] = [];
  let cursor = 0;

  while (cursor < clean.length) {
    let matchedToken: string | null = null;
    for (const token of KEY_GRAMMAR_TOKENS) {
      if (clean.startsWith(token, cursor)) {
        // Avoid highlighting single-char particles inside the very first character of a word
        if (token.length === 1 && cursor === 0) continue;
        matchedToken = token;
        break;
      }
    }

    if (matchedToken) {
      segments.push({ text: matchedToken, highlight: true });
      cursor += matchedToken.length;
    } else {
      const prev = segments[segments.length - 1];
      if (prev && !prev.highlight) {
        prev.text += clean[cursor];
      } else {
        segments.push({ text: clean[cursor], highlight: false });
      }
      cursor++;
    }
  }

  return segments.filter((s) => s.text.trim().length > 0);
}

interface GrammarSentenceAnimatorProps {
  grammarPoint: GrammarPoint;
}

/**
 * 🎬 文法句型積木組裝動畫器
 * 將例句自動拆解成「詞彙積木 ＋ 朱紅重點助詞／句尾積木」，逐塊彈出拼合成完整日文句並播放真人讀音！
 */
export const GrammarSentenceAnimator: React.FC<GrammarSentenceAnimatorProps> = ({
  grammarPoint,
}) => {
  const { progress } = useApp();
  const examples = grammarPoint.examples ?? [];
  const [exIdx, setExIdx] = useState(0);
  const example = examples[exIdx] ?? examples[0];

  const segments = useMemo(
    () => (example ? segmentSentence(example.kanji) : []),
    [example]
  );

  const [visibleCount, setVisibleCount] = useState(segments.length);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (visibleCount >= segments.length) {
      setPlaying(false);
      if (example && progress.preferences.includeListening !== false) {
        speakJapanese(example.hiragana, progress.preferences.speechRate);
      }
      return;
    }
    const t = window.setTimeout(() => {
      setVisibleCount((c) => c + 1);
    }, 320);
    return () => window.clearTimeout(t);
  }, [playing, visibleCount, segments.length, example, progress.preferences.includeListening, progress.preferences.speechRate]);

  if (!example || segments.length === 0) return null;

  const startPlay = (nextIdx = exIdx) => {
    if (nextIdx !== exIdx) setExIdx(nextIdx);
    setVisibleCount(0);
    setPlaying(true);
  };

  return (
    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50/70 via-white to-rose-50/60 dark:from-amber-950/25 dark:via-ink-900 dark:to-rose-950/20 border border-amber-500/30 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-800 dark:text-amber-300">
          <Sparkles size={13} className="text-vermilion-500" />
          句型積木組裝動畫
          {examples.length > 1 && (
            <div className="flex gap-1 ml-1">
              {examples.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => startPlay(i)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                    i === exIdx
                      ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                      : 'bg-white dark:bg-ink-800 border-washi-200 dark:border-ink-700'
                  }`}
                >
                  例句 {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => startPlay(exIdx)}
            className="px-2.5 py-1 rounded-lg bg-vermilion-500 hover:bg-vermilion-600 text-white text-[11px] font-bold inline-flex items-center gap-1"
          >
            {playing ? <RotateCcw size={12} className="animate-spin" /> : <Play size={12} />}
            {playing ? '組裝中...' : '播放動畫'}
          </button>
          <button
            type="button"
            onClick={() => speakJapanese(example.hiragana, progress.preferences.speechRate)}
            className="px-2 py-1 rounded-lg bg-white dark:bg-ink-800 border border-washi-200 dark:border-ink-700 text-[11px] font-bold inline-flex items-center gap-1 hover:border-indigojp-500"
          >
            <Volume2 size={12} className="text-indigojp-500" /> 讀句
          </button>
        </div>
      </div>

      {/* Animated Sentence Blocks */}
      <div className="min-h-[54px] p-3 rounded-xl bg-white/90 dark:bg-ink-800/90 border border-washi-200 dark:border-ink-700 flex flex-wrap items-center gap-1.5">
        {segments.slice(0, visibleCount).map((seg, idx) => (
          <span
            key={`${exIdx}-${idx}-${seg.text}`}
            className={`px-2.5 py-1 rounded-xl font-jp font-bold text-sm sm:text-base animate-tile-snap ${
              seg.highlight
                ? 'bg-vermilion-500 text-white shadow-sm ring-2 ring-vermilion-500/25'
                : 'bg-washi-100 dark:bg-ink-900 text-ink-900 dark:text-washi-50 border border-washi-200 dark:border-ink-700'
            }`}
          >
            {seg.text}
          </span>
        ))}
        {visibleCount >= segments.length && (
          <span className="font-jp font-bold text-base opacity-60 animate-pop">。</span>
        )}
      </div>

      {visibleCount >= segments.length && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] animate-pop px-1">
          <span className="font-jp opacity-70">{example.hiragana}</span>
          <span className="font-bold text-indigojp-600 dark:text-indigo-300">
            ➡ {example.cantonese}
          </span>
        </div>
      )}
    </div>
  );
};

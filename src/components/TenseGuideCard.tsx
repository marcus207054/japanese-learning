import React from 'react';
import { AlertTriangle, BookOpen } from 'lucide-react';
import { ConjugationFormKey } from '../types';
import { DETAILED_TENSE_GUIDES } from '../data/tenseGuides';
import { ConjugationAnimator } from './ConjugationAnimator';

interface TenseGuideCardProps {
  formKey: ConjugationFormKey;
  compact?: boolean;
  /** 若傳入 chapterOrder，會自動隱藏該課尚未教到嘅詞性（例如第 1–3 課唔會提早出現形容詞變化或 N4 敬語例外） */
  chapterOrder?: number;
}

export const TenseGuideCard: React.FC<TenseGuideCardProps> = ({
  formKey,
  compact = false,
  chapterOrder,
}) => {
  const guide = DETAILED_TENSE_GUIDES[formKey];
  if (!guide) return null;

  const visibleGroups = guide.groups.filter((grp) => {
    if (!chapterOrder) return true;
    const isIAdjGroup = grp.groupName.includes('い形容詞');
    const isNaAdjGroup = grp.groupName.includes('な形容詞');
    if (isIAdjGroup && isNaAdjGroup) {
      // Combined い/な adjective box: only show once BOTH い-adj (Ch 4) and な-adj (Ch 5) have been taught!
      return chapterOrder >= 5;
    }
    if (isIAdjGroup && chapterOrder < 4) return false;
    if (isNaAdjGroup && chapterOrder < 5) return false;
    return true;
  });

  const visibleExceptions = guide.exceptions.filter((ex) => {
    if (!chapterOrder) return true;
    if (ex.includes('いい') && chapterOrder < 4) return false;
    if (ex.includes('いらっしゃる') && chapterOrder < 24) return false;
    return true;
  });

  const hiddenAdjNotice =
    chapterOrder !== undefined &&
    chapterOrder < 4 &&
    guide.groups.length > visibleGroups.length;

  return (
    <div className={`stationery-card ${compact ? 'p-4' : 'p-6'} space-y-4`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                guide.level === 'N5'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
              }`}
            >
              JLPT {guide.level}
            </span>
            <h3 className="text-base md:text-lg font-display font-bold flex items-center gap-1.5">
              <BookOpen size={17} className="text-vermilion-500" />
              {guide.title}
            </h3>
          </div>
          <p className="text-xs md:text-sm opacity-85 mt-1">{guide.whenToUse}</p>
        </div>
      </div>

      {guide.howToDistinguish && (
        <div className="px-3.5 py-2.5 rounded-xl bg-indigojp-500/10 text-indigojp-700 dark:text-indigo-200 text-xs font-bold">
          💡 核心口訣：{guide.howToDistinguish}
        </div>
      )}

      {/* Interactive Step-by-Step Conjugation Animation */}
      <ConjugationAnimator formKey={formKey} chapterOrder={chapterOrder} />

      {/* Different Verb / Adjective Groups Step-by-Step */}
      <div className="space-y-3">
        {visibleGroups.map((grp, gIdx) => (
          <div
            key={gIdx}
            className="p-4 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 space-y-2.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${grp.badgeColor}`}>
                {grp.groupName}
              </span>
            </div>

            <p className="text-xs md:text-sm font-medium leading-relaxed">{grp.rule}</p>

            {/* 50-on Shift Table if applicable */}
            {grp.shiftTable && grp.shiftTable.length > 0 && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                {grp.shiftTable.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="p-2.5 rounded-xl bg-white dark:bg-ink-800 border border-washi-200 dark:border-ink-700 text-xs"
                  >
                    <div className="flex items-center justify-between font-jp font-black">
                      <span className="text-indigojp-600 dark:text-indigo-300">{row.from}</span>
                      <span className="text-vermilion-500">→ {row.to}</span>
                    </div>
                    <div className="font-jp text-[11px] opacity-80 mt-0.5">{row.example}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Step-by-Step Examples */}
            <div className="space-y-1.5 pt-1">
              {grp.examples.map((ex, eIdx) => (
                <div
                  key={eIdx}
                  className="p-2.5 rounded-xl bg-white dark:bg-ink-800 border border-washi-200/80 dark:border-ink-700 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <div className="font-jp font-bold">
                    <span>{ex.base}</span>
                    <span className="mx-1.5 text-vermilion-500">→</span>
                    <span className="text-vermilion-600 dark:text-vermilion-400">{ex.result}</span>
                  </div>
                  <div className="text-[11px] opacity-80">{ex.steps}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Notice when adjective rules are deferred to Units 4–5 */}
      {hiddenAdjNotice && (
        <div className="p-2.5 rounded-xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 text-[11px] opacity-75">
          📌 本課專注掌握<strong>動詞</strong>變化；<strong>い形容詞／な形容詞</strong>嘅分辨同變化會喺第 4–5 課專門詳細教授與測驗！
        </div>
      )}

      {/* Exceptions Callout */}
      {visibleExceptions.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1 text-xs text-amber-900 dark:text-amber-200">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle size={14} className="shrink-0" /> 必記例外與小心位：
          </div>
          {visibleExceptions.map((ex, i) => (
            <div key={i} className="pl-5">
              • {ex}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { AlertTriangle, BookOpen } from 'lucide-react';
import { ConjugationFormKey } from '../types';
import { DETAILED_TENSE_GUIDES } from '../data/tenseGuides';

interface TenseGuideCardProps {
  formKey: ConjugationFormKey;
  compact?: boolean;
}

export const TenseGuideCard: React.FC<TenseGuideCardProps> = ({ formKey, compact = false }) => {
  const guide = DETAILED_TENSE_GUIDES[formKey];
  if (!guide) return null;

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

      {/* Different Verb / Adjective Groups Step-by-Step */}
      <div className="space-y-3">
        {guide.groups.map((grp, gIdx) => (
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

      {/* Exceptions Callout */}
      {guide.exceptions.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1 text-xs text-amber-900 dark:text-amber-200">
          <div className="font-bold flex items-center gap-1.5">
            <AlertTriangle size={14} className="shrink-0" /> 必記例外與小心位：
          </div>
          {guide.exceptions.map((ex, i) => (
            <div key={i} className="pl-5">
              • {ex}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

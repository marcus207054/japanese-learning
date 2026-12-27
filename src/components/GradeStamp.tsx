import React from 'react';
import { TestGrade } from '../types';
import { GRADE_META } from '../utils/gradingEngine';

interface GradeStampProps {
  grade: TestGrade;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'badge' | 'overlay';
  caption?: string;
  className?: string;
}

const GRADE_STYLE: Record<TestGrade, string> = {
  'A+': 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/10 shadow-[0_0_16px_rgba(245,158,11,0.28)]',
  A: 'border-vermilion-500 text-vermilion-600 dark:text-vermilion-400 bg-vermilion-500/10 shadow-[0_0_12px_rgba(232,74,50,0.2)]',
  B: 'border-indigojp-500 text-indigojp-600 dark:text-indigo-300 bg-indigojp-500/10',
  C: 'border-teal-600 text-teal-700 dark:text-teal-300 bg-teal-500/10',
  F: 'border-rose-600 text-rose-600 dark:text-rose-400 bg-rose-500/10',
};

const OVERLAY_STYLE: Record<TestGrade, string> = {
  'A+': 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/[0.07]',
  A: 'border-vermilion-500 text-vermilion-600 dark:text-vermilion-400 bg-vermilion-500/[0.07]',
  B: 'border-indigojp-500 text-indigojp-600 dark:text-indigo-300 bg-indigojp-500/[0.07]',
  C: 'border-teal-600 text-teal-700 dark:text-teal-300 bg-teal-500/[0.07]',
  F: 'border-rose-600 text-rose-600 dark:text-rose-400 bg-rose-500/[0.07]',
};

/**
 * 日式印章（判子 Hanko）評級蓋印元件
 * - `variant="overlay"`：大幅半透明朱印蓋印，直接覆蓋卡片一半至大部分區域（pointer-events-none，不阻礙閱讀與點擊）
 * - `variant="badge"`：結算大印章或迷你徽章
 */
export const GradeStamp: React.FC<GradeStampProps> = ({
  grade,
  size = 'md',
  variant = 'badge',
  caption,
  className = '',
}) => {
  const meta = GRADE_META[grade];
  const colorCls = GRADE_STYLE[grade];

  if (variant === 'overlay') {
    const overlayColor = OVERLAY_STYLE[grade];
    const isLargeOverlay = size === 'lg' || size === 'xl';
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none absolute z-0 flex items-center justify-center rounded-full -rotate-12 font-display opacity-[0.24] dark:opacity-[0.30] ${
          isLargeOverlay
            ? 'w-44 h-44 sm:w-52 sm:h-52 border-[6px] -right-4 top-1/2 -translate-y-1/2'
            : 'w-36 h-36 sm:w-40 sm:h-40 border-[5px] -right-3 top-1/2 -translate-y-1/2'
        } ${overlayColor} ${className}`}
      >
        <div
          className={`absolute rounded-full border-dashed border-current opacity-75 ${
            isLargeOverlay ? 'inset-[7px] border-[3px]' : 'inset-[6px] border-2'
          }`}
        />
        <div className="flex flex-col items-center justify-center leading-none">
          <span
            className={`font-jp font-black tracking-widest opacity-90 ${
              isLargeOverlay ? 'text-xs sm:text-sm' : 'text-[11px] sm:text-xs'
            }`}
          >
            {caption ?? meta.sealChar}
          </span>
          <span
            className={`font-black tracking-tighter mt-1 ${
              isLargeOverlay ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl'
            }`}
          >
            {grade}
          </span>
          <span
            className={`font-jp font-bold mt-1 opacity-85 ${
              isLargeOverlay ? 'text-[11px]' : 'text-[10px]'
            }`}
          >
            {meta.label}
          </span>
        </div>
      </div>
    );
  }

  if (size === 'xs') {
    return (
      <span
        title={`${meta.label}（${meta.description}）`}
        className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-md border font-black text-[10px] leading-none tracking-tight ${colorCls} ${className}`}
      >
        {grade}
      </span>
    );
  }

  const sizeMap = {
    sm: {
      outer: 'w-12 h-12 border-2',
      inner: 'inset-[3px] border',
      gradeText: 'text-base',
      sealText: 'text-[8px]',
    },
    md: {
      outer: 'w-16 h-16 border-[3px]',
      inner: 'inset-[3px] border',
      gradeText: 'text-xl',
      sealText: 'text-[9px]',
    },
    lg: {
      outer: 'w-28 h-28 border-4',
      inner: 'inset-[5px] border-2',
      gradeText: 'text-4xl',
      sealText: 'text-xs',
    },
    xl: {
      outer: 'w-36 h-36 border-[5px]',
      inner: 'inset-[6px] border-2',
      gradeText: 'text-5xl',
      sealText: 'text-sm',
    },
  }[size];

  return (
    <div
      title={`${caption ? `${caption}：` : ''}${grade}（${meta.label}）`}
      className={`relative rounded-full flex flex-col items-center justify-center select-none -rotate-6 shrink-0 font-display ${sizeMap.outer} ${colorCls} ${className}`}
    >
      <div
        className={`pointer-events-none absolute rounded-full border-dashed border-current opacity-60 ${sizeMap.inner}`}
      />
      <span className={`font-jp font-black leading-none opacity-85 ${sizeMap.sealText}`}>
        {caption ?? meta.sealChar}
      </span>
      <span className={`font-black leading-none tracking-tighter mt-0.5 ${sizeMap.gradeText}`}>
        {grade}
      </span>
    </div>
  );
};

import React from 'react';
import { TestGrade } from '../types';
import { GRADE_META } from '../utils/gradingEngine';

interface GradeStampProps {
  grade: TestGrade;
  size?: 'xs' | 'sm' | 'md' | 'lg';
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

/**
 * 日式印章（判子 Hanko）評級蓋印元件
 * 用於章節總評（三試平均）、單科測驗卡片、以及測驗結算畫面
 */
export const GradeStamp: React.FC<GradeStampProps> = ({
  grade,
  size = 'md',
  caption,
  className = '',
}) => {
  const meta = GRADE_META[grade];
  const colorCls = GRADE_STYLE[grade];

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
      outer: 'w-24 h-24 border-4',
      inner: 'inset-[4px] border-2',
      gradeText: 'text-3xl',
      sealText: 'text-[11px]',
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

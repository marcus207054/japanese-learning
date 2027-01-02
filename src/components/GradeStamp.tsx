import React, { useId } from 'react';
import { TestGrade } from '../types';
import { GRADE_META } from '../utils/gradingEngine';

export type StampValue = TestGrade | 'PENDING' | 'WIP';

interface GradeStampProps {
  grade: StampValue;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'badge' | 'overlay';
  styleVariant?: 'classic' | 'ai';
  caption?: string;
  className?: string;
}

const BADGE_XS_STYLE: Record<StampValue, string> = {
  'A+': 'border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/10',
  A: 'border-vermilion-500 text-vermilion-600 dark:text-vermilion-400 bg-vermilion-500/10',
  B: 'border-indigojp-500 text-indigojp-600 dark:text-indigo-300 bg-indigojp-500/10',
  C: 'border-teal-600 text-teal-700 dark:text-teal-300 bg-teal-500/10',
  F: 'border-rose-600 text-rose-600 dark:text-rose-400 bg-rose-500/10',
  WIP: 'border-amber-500/60 text-amber-700 dark:text-amber-300 bg-amber-500/10',
  PENDING: 'border-washi-300 dark:border-ink-600 text-ink-700/60 dark:text-washi-300/60 bg-washi-100/60 dark:bg-ink-900/60',
};

const INK_COLOR_CLASS: Record<StampValue, string> = {
  'A+': 'text-amber-600 dark:text-amber-400',
  A: 'text-vermilion-600 dark:text-vermilion-500',
  B: 'text-indigojp-600 dark:text-indigo-400',
  C: 'text-teal-700 dark:text-teal-400',
  F: 'text-rose-600 dark:text-rose-500',
  WIP: 'text-amber-600 dark:text-amber-400',
  PENDING: 'text-ink-700 dark:text-washi-300',
};

/**
 * Generates an organic scalloped wavy seal path (like a real rubber/wax grade stamp)
 */
function buildScallopedPath(cx: number, cy: number, baseR: number, amp: number, lobes: number): string {
  const steps = lobes * 10;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const r = baseR + Math.sin(theta * lobes) * amp;
    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `${pts.join(' ')} Z`;
}

const AI_INK_COLOR_CLASS: Record<StampValue, string> = {
  'A+': 'text-fuchsia-600 dark:text-fuchsia-400',
  A: 'text-purple-600 dark:text-purple-400',
  B: 'text-sky-600 dark:text-sky-400',
  C: 'text-cyan-600 dark:text-cyan-400',
  F: 'text-rose-600 dark:text-rose-400',
  WIP: 'text-purple-500 dark:text-purple-300',
  PENDING: 'text-purple-700/70 dark:text-purple-300/60',
};

const OUTER_SCALLOP = buildScallopedPath(110, 110, 99, 5.2, 18);

function buildOctagonPath(cx: number, cy: number, r: number, rotateDeg = 22.5): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const theta = ((i * 45 + rotateDeg) * Math.PI) / 180;
    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `${pts.join(' ')} Z`;
}

const AI_OUTER_OCTAGON = buildOctagonPath(110, 110, 98, 22.5);
const AI_INNER_OCTAGON = buildOctagonPath(110, 110, 84, 22.5);
const AI_CORE_OCTAGON = buildOctagonPath(110, 110, 56, 22.5);

/**
 * 真實感做舊朱印／波浪邊評級印章（SVG）
 * - 波浪齒邊外框 ＋ 雙重細圓框 ＋ 上下弧形 GRADE 字樣
 * - 內建做舊墨跡缺口遮罩（模擬真實印章部分位置唔上色嘅復古手感）
 * - 特大粗體評級字母（A+ / A / B / C / F）
 */
export const GradeStamp: React.FC<GradeStampProps> = ({
  grade,
  size = 'md',
  variant = 'badge',
  styleVariant = 'classic',
  caption,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const isStatusStamp = grade === 'PENDING' || grade === 'WIP';
  const meta = isStatusStamp
    ? {
        label: grade === 'WIP' ? '進行中' : '未完成',
        description: grade === 'WIP' ? '測驗進行中（已有存檔）' : '尚未考取評級印章',
      }
    : GRADE_META[grade];

  if (size === 'xs') {
    return (
      <span
        title={`${meta.label}（${meta.description}）`}
        className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-md border font-black text-[10px] leading-none tracking-tight ${BADGE_XS_STYLE[grade]} ${className}`}
      >
        {grade === 'PENDING' ? '未考' : grade === 'WIP' ? '進行中' : grade}
      </span>
    );
  }

  const inkCls = styleVariant === 'ai' ? AI_INK_COLOR_CLASS[grade] : INK_COLOR_CLASS[grade];
  const centerText = grade === 'PENDING' ? '?' : grade === 'WIP' ? 'WIP' : grade;
  const arcText =
    styleVariant === 'ai'
      ? isStatusStamp
        ? 'AI PENDING'
        : 'AI BONUS'
      : isStatusStamp
      ? 'PENDING'
      : 'GRADE';
  const centerFontSize =
    grade === 'WIP' ? '40' : centerText.length > 1 ? '74' : '90';
  const centerLetterSpacing = grade === 'WIP' ? '2' : centerText.length > 1 ? '-4' : '0';
  const maskId = `stamp-distress-${uid}`;
  const topArcId = `stamp-top-arc-${uid}`;
  const botArcId = `stamp-bot-arc-${uid}`;

  const overlayOpacityClass =
    grade === 'PENDING'
      ? 'opacity-[0.12] dark:opacity-[0.16]'
      : grade === 'WIP'
      ? 'opacity-[0.20] dark:opacity-[0.25]'
      : 'opacity-[0.27] dark:opacity-[0.34]';

  const wrapperSizeClass =
    variant === 'overlay'
      ? size === 'lg' || size === 'xl'
        ? 'w-44 h-44 sm:w-52 sm:h-52 -right-5 top-1/2 -translate-y-1/2'
        : 'w-36 h-36 sm:w-44 sm:h-44 -right-4 top-1/2 -translate-y-1/2'
      : {
          sm: 'w-16 h-16',
          md: 'w-20 h-20',
          lg: 'w-32 h-32',
          xl: 'w-40 h-40',
        }[size];

  if (styleVariant === 'ai') {
    return (
      <div
        title={variant === 'badge' ? `${caption ? `${caption}：` : ''}AI ${grade}（${meta.label}）` : undefined}
        aria-hidden={variant === 'overlay' ? true : undefined}
        className={`${
          variant === 'overlay'
            ? `pointer-events-none select-none absolute z-0 ${overlayOpacityClass} rotate-6`
            : 'relative inline-flex items-center justify-center select-none shrink-0 rotate-3 drop-shadow-sm animate-stamp-slam'
        } ${wrapperSizeClass} ${inkCls} ${className}`}
      >
        <svg viewBox="0 0 220 220" className="w-full h-full overflow-visible">
          <g fill="currentColor" stroke="currentColor">
            {/* Outer geometric octagon frame */}
            <path d={AI_OUTER_OCTAGON} fill="none" strokeWidth="6" strokeLinejoin="round" />
            {/* Inner dashed tech octagon */}
            <path
              d={AI_INNER_OCTAGON}
              fill="none"
              strokeWidth="2.2"
              strokeDasharray="7 5"
              strokeLinejoin="round"
            />
            {/* Center crisp octagon */}
            <path d={AI_CORE_OCTAGON} fill="none" strokeWidth="3" strokeLinejoin="round" />

            {/* Sparkle accents at left & right */}
            <text x="31" y="114" textAnchor="middle" dominantBaseline="central" stroke="none" fontSize="15">
              ✦
            </text>
            <text x="189" y="114" textAnchor="middle" dominantBaseline="central" stroke="none" fontSize="15">
              ✦
            </text>

            {/* Top & Bottom AI Banner Text */}
            <text
              x="110"
              y="43"
              textAnchor="middle"
              dominantBaseline="central"
              stroke="none"
              fontSize="14"
              fontWeight="900"
              letterSpacing="3.5"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              ✦ {arcText} ✦
            </text>
            <text
              x="110"
              y="177"
              textAnchor="middle"
              dominantBaseline="central"
              stroke="none"
              fontSize="14"
              fontWeight="900"
              letterSpacing="3.5"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              ✦ {arcText} ✦
            </text>

            {/* Bold Geometric Center Grade */}
            <text
              x="110"
              y="112"
              textAnchor="middle"
              dominantBaseline="central"
              stroke="none"
              fontSize={grade === 'WIP' ? '38' : centerText.length > 1 ? '68' : '84'}
              fontWeight="900"
              letterSpacing={grade === 'WIP' ? '2' : centerText.length > 1 ? '-3' : '0'}
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {centerText}
            </text>
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      title={variant === 'badge' ? `${caption ? `${caption}：` : ''}${grade}（${meta.label}）` : undefined}
      aria-hidden={variant === 'overlay' ? true : undefined}
      className={`${
        variant === 'overlay'
          ? `pointer-events-none select-none absolute z-0 ${overlayOpacityClass} -rotate-12`
          : 'relative inline-flex items-center justify-center select-none shrink-0 -rotate-6 drop-shadow-sm animate-stamp-slam'
      } ${wrapperSizeClass} ${inkCls} ${className}`}
    >
      <svg
        viewBox="0 0 220 220"
        className="w-full h-full overflow-visible"
        role={variant === 'badge' ? 'img' : undefined}
        aria-label={variant === 'badge' ? `Grade ${grade}` : undefined}
      >
        <defs>
          {/* Curved text paths for top and bottom "GRADE" arcs */}
          <path id={topArcId} d="M 42,110 A 68,68 0 0,1 178,110" fill="none" />
          <path id={botArcId} d="M 34,112 A 76,76 0 0,0 186,112" fill="none" />

          {/* Distressed rubber-stamp ink mask: white = visible ink, black = realistic missing-ink gaps */}
          <mask id={maskId}>
            <rect x="0" y="0" width="220" height="220" fill="white" />
            {/* Missing ink patches along outer scalloped border & rings */}
            <ellipse cx="168" cy="48" rx="9" ry="4" transform="rotate(35 168 48)" fill="black" />
            <ellipse cx="182" cy="70" rx="6" ry="2.8" transform="rotate(55 182 70)" fill="black" />
            <ellipse cx="50" cy="44" rx="7" ry="3" transform="rotate(-38 50 44)" fill="black" />
            <ellipse cx="32" cy="88" rx="5" ry="2.5" transform="rotate(-75 32 88)" fill="black" />
            <ellipse cx="44" cy="166" rx="8" ry="3.5" transform="rotate(42 44 166)" fill="black" />
            <ellipse cx="174" cy="168" rx="10" ry="3.8" transform="rotate(-35 174 168)" fill="black" />
            <ellipse cx="142" cy="195" rx="7" ry="3" transform="rotate(-18 142 195)" fill="black" />
            <ellipse cx="78" cy="24" rx="6" ry="2.5" transform="rotate(14 78 24)" fill="black" />
            <ellipse cx="198" cy="128" rx="5.5" ry="2.8" transform="rotate(80 198 128)" fill="black" />
            {/* Fine dry-ink speckles & scratches across rings and center */}
            <circle cx="155" cy="34" r="2.6" fill="black" />
            <circle cx="162" cy="39" r="1.9" fill="black" />
            <circle cx="192" cy="96" r="2.2" fill="black" />
            <circle cx="186" cy="148" r="2.8" fill="black" />
            <circle cx="162" cy="179" r="2.3" fill="black" />
            <circle cx="96" cy="202" r="2.5" fill="black" />
            <circle cx="62" cy="182" r="2.1" fill="black" />
            <circle cx="24" cy="124" r="2.6" fill="black" />
            <circle cx="38" cy="64" r="2.0" fill="black" />
            <circle cx="122" cy="20" r="2.4" fill="black" />
            <path
              d="M 152 38 L 176 58 M 36 146 L 56 170 M 164 156 L 188 174 M 62 32 L 84 22"
              stroke="black"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Subtle paper-grain breaks on center letter */}
            <circle cx="96" cy="96" r="1.6" fill="black" />
            <circle cx="126" cy="126" r="1.8" fill="black" />
            <ellipse cx="114" cy="84" rx="3.2" ry="1.2" transform="rotate(-22 114 84)" fill="black" />
            <ellipse cx="92" cy="134" rx="3.4" ry="1.3" transform="rotate(18 92 134)" fill="black" />
          </mask>
        </defs>

        <g mask={`url(#${maskId})`} fill="currentColor" stroke="currentColor">
          {/* Outer scalloped solid ring (donut via evenodd fill-rule) */}
          <path
            d={`${OUTER_SCALLOP} M 110,23 A 87,87 0 1,0 110,197 A 87,87 0 1,0 110,23 Z`}
            fillRule="evenodd"
            stroke="none"
          />

          {/* Inner thin ink ring separating scalloped rim and text band */}
          <circle cx="110" cy="110" r="82" fill="none" strokeWidth="2.4" />

          {/* Center medallion ring */}
          <circle cx="110" cy="110" r="50" fill="none" strokeWidth="3.2" />

          {/* Top curved arc text */}
          <text
            stroke="none"
            fontSize={isStatusStamp ? '16' : '19'}
            fontWeight="900"
            letterSpacing={isStatusStamp ? '4.5' : '6'}
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
              {arcText}
            </textPath>
          </text>

          {/* Bottom curved arc text */}
          <text
            stroke="none"
            fontSize={isStatusStamp ? '16' : '19'}
            fontWeight="900"
            letterSpacing={isStatusStamp ? '4.5' : '6'}
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            <textPath href={`#${botArcId}`} startOffset="50%" textAnchor="middle">
              {arcText}
            </textPath>
          </text>

          {/* Huge Bold Center Grade Letter / Status */}
          <text
            x="110"
            y="114"
            textAnchor="middle"
            dominantBaseline="central"
            stroke="none"
            fontSize={centerFontSize}
            fontWeight="900"
            letterSpacing={centerLetterSpacing}
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            {centerText}
          </text>
        </g>
      </svg>
    </div>
  );
};

import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../Subtitle';

export const INSTALLMENT_NOTEBOOK_ID = 'installment_notebook';

export const DEFAULT_INSTALLMENT_PAGES: readonly string[] = [
  'Kỳ 1: 1 cốc trà đá',
  'Kỳ 2: 1 gói hướng dương',
  'Kỳ 3: nợ',
];

const COLORS = {
  cover: '#6E8B5A', // yellowed olive-green cover
  coverShade: '#546C44',
  paper: '#F4EBD0',
  paperFold: '#DFD4B4',
  ink: '#2B3A67',
  stroke: '#1E1A18',
} as const;

export interface InstallmentNotebookProps {
  /**
   * - `pocket`: crumpled, rolled notebook sticking out of the character's right back pocket (`back_pocket`).
   * - `held`: held open in the character's right hand (`customSlots.rightHand`), dog-eared with handwritten lines.
   */
  state?: 'pocket' | 'held' | 'closed';
  /** Optional custom artwork in the open spread's local coordinates (x ±26, y ±17). */
  spread?: React.ReactNode;
  /** Vietnamese lines shown on the open pages. */
  pages?: readonly string[];
  scale?: number;
  strokeWidth?: number;
}

/**
 * Crumpled installment notebook (`installment_notebook`).
 * Cover #6E8B5A, paper #F4EBD0, ink #2B3A67.
 */
export const InstallmentNotebook: React.FC<InstallmentNotebookProps> = ({
  state = 'pocket',
  spread,
  pages = DEFAULT_INSTALLMENT_PAGES,
  scale = 1,
  strokeWidth = 2.6,
}) => {
  const outlineW = strokeWidth * 2;

  if (state === 'pocket') {
    return (
      <g data-prop={INSTALLMENT_NOTEBOOK_ID} transform={`scale(${scale})`}>
        {/* Pass 1: Thick outer silhouette sticking out of character's right back pocket */}
        <path
          d="M -9 4 L -12 -24 Q -5 -28, 3 -25 L 11 -22 L 8 6 Z"
          fill="none"
          stroke={COLORS.stroke}
          strokeWidth={outlineW}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Pass 2: Yellowed green cover + crumpled paper edge */}
        <path
          d="M -9 4 L -12 -24 Q -5 -28, 3 -25 L 11 -22 L 8 6 Z"
          fill={COLORS.cover}
        />
        <path
          d="M -9 -22 Q -2 -26, 6 -23 L 5 -18 Q -2 -20, -8 -17 Z"
          fill={COLORS.paper}
          stroke={COLORS.stroke}
          strokeWidth={1.6}
        />
        <path
          d="M -7 -12 L 5 -10 M -6 -5 L 4 -6"
          stroke={COLORS.coverShade}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (state === 'closed') {
    return (
      <g data-prop={INSTALLMENT_NOTEBOOK_ID} transform={`scale(${scale})`}>
        <path d="M -14 -18 L 13 -21 L 14 17 L -13 20 Z" fill={COLORS.paper}
          stroke={COLORS.stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
        <path d="M -14 -20 L 12 -23 L 12 14 L -14 18 Z" fill={COLORS.cover}
          stroke={COLORS.stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
        <path d="M -10 -20 L -10 17 M -4 -10 L 7 -11 M -4 -5 L 5 -6"
          fill="none" stroke={COLORS.coverShade} strokeWidth={1.4} />
      </g>
    );
  }

  return (
    <g data-prop={INSTALLMENT_NOTEBOOK_ID} transform={`scale(${scale})`}>
      {/* Pass 1: Open dog-eared notebook outline */}
      <path
        d="M -28 -20 L 0 -17 L 28 -21 L 26 16 L 19 20 L 0 17 L -26 20 Z"
        fill="none"
        stroke={COLORS.stroke}
        strokeWidth={outlineW}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Pass 2: Cover backing + aged paper */}
      <path
        d="M -28 -20 L 0 -17 L 28 -21 L 26 16 L 19 20 L 0 17 L -26 20 Z"
        fill={COLORS.paper}
      />
      <polygon
        points="19,20 26,16 19,13"
        fill={COLORS.paperFold}
        stroke={COLORS.stroke}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <line x1={0} y1={-17} x2={0} y2={17} stroke={COLORS.stroke} strokeWidth={2} />
      {spread ?? pages.slice(0, 3).map((_, idx) => {
        const y = -8 + idx * 9;
        return (
          <g key={idx}>
            <line x1={-22} y1={y} x2={-4} y2={y} stroke="#A8C0D6" strokeWidth={1.1} />
            <line x1={4} y1={y} x2={22} y2={y} stroke="#A8C0D6" strokeWidth={1.1} />
            <path
              d={`M -21 ${y - 2} Q -14 ${y - 4}, -6 ${y - 2}`}
              fill="none"
              stroke={COLORS.ink}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <path
              d={`M 5 ${y - 2} Q 13 ${y - 4}, 20 ${y - 2}`}
              fill="none"
              stroke={COLORS.ink}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </g>
  );
};

export interface InstallmentNotebookCloseUpProps {
  /** Reveal progress 0..1: the 3 lines appear one by one across [0..0.33], [0.33..0.66], [0.66..1]. */
  progress?: number;
  pages?: readonly string[];
  title?: string;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Full-frame 1080x1920 insert shot of the installment notebook
 * with the 3 Vietnamese lines revealing sequentially via `progress` (0..1).
 */
export const InstallmentNotebookCloseUp: React.FC<
  InstallmentNotebookCloseUpProps
> = ({
  progress = 1,
  pages = DEFAULT_INSTALLMENT_PAGES,
  title = 'SỔ TRẢ GÓP',
}) => {
  const p = clamp01(progress);

  return (
    <g data-prop={`${INSTALLMENT_NOTEBOOK_ID}_closeup`}>
      {/* Darkened warm vignette backdrop (1080x1920) */}
      <rect x={0} y={0} width={1080} height={1920} fill="#1E242E" opacity={0.92} />

      <g transform="translate(540, 920) rotate(-2.5)">
        {/* Drop shadow */}
        <rect
          x={-410}
          y={-320}
          width={840}
          height={680}
          rx={28}
          fill="rgba(0, 0, 0, 0.35)"
          transform="translate(18, 22)"
        />

        {/* Yellowed green notebook cover (#6E8B5A) */}
        <rect
          x={-420}
          y={-330}
          width={840}
          height={680}
          rx={24}
          fill={COLORS.cover}
          stroke={COLORS.stroke}
          strokeWidth={10}
        />

        {/* Open cream paper (#F4EBD0) with dog-eared bottom-right corner */}
        <path
          d="M -392 -302 L 392 -302 L 392 260 L 315 322 L -392 322 Z"
          fill={COLORS.paper}
          stroke={COLORS.stroke}
          strokeWidth={7}
          strokeLinejoin="round"
        />

        {/* Dog-ear fold */}
        <polygon
          points="315,322 392,260 310,256"
          fill={COLORS.paperFold}
          stroke={COLORS.stroke}
          strokeWidth={6}
          strokeLinejoin="round"
        />

        {/* Top spiral/stitch binding */}
        {[-320, -240, -160, -80, 0, 80, 160, 240, 320].map((bx) => (
          <g key={bx}>
            <circle cx={bx} cy={-278} r={9} fill="#2A313D" />
            <path
              d={`M ${bx - 5} -318 C ${bx - 5} -346, ${bx + 5} -346, ${bx + 5} -278`}
              fill="none"
              stroke={COLORS.stroke}
              strokeWidth={5}
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Tea-cup ring stain on lower-left paper */}
        <circle
          cx={-240}
          cy={210}
          r={68}
          fill="none"
          stroke="#C98A2B"
          strokeWidth={9}
          opacity={0.28}
        />

        {/* Ruled notebook lines */}
        {[-120, -20, 80, 180, 260].map((ly) => (
          <line
            key={ly}
            x1={-355}
            y1={ly}
            x2={355}
            y2={ly}
            stroke="#A5BDD4"
            strokeWidth={2.6}
          />
        ))}
        {/* Vertical margin line */}
        <line x1={-315} y1={-250} x2={-315} y2={315} stroke="#D98B8B" strokeWidth={2.5} />

        {/* Title header */}
        <text
          x={0}
          y={-175}
          textAnchor="middle"
          fill={COLORS.ink}
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={48}
          fontWeight={800}
          letterSpacing="0.04em"
        >
          {title}
        </text>

        {/* 3 Vietnamese lines appearing one by one via progress (0..1) */}
        {pages.map((line, idx) => {
          const slice = 1 / Math.max(1, pages.length);
          const localP = clamp01((p - idx * slice) / (slice * 0.65));
          if (localP <= 0.01) return null;
          const isLast = idx === pages.length - 1;
          const y = -40 + idx * 100;

          return (
            <g
              key={idx}
              opacity={localP}
              transform={`translate(${(1 - localP) * -24}, 0)`}
            >
              <text
                x={-292}
                y={y}
                fill={isLast ? '#B91C1C' : COLORS.ink}
                fontFamily={VIETNAMESE_FONT_FAMILY}
                fontSize={40}
                fontWeight={isLast ? 800 : 700}
              >
                • {line}
              </text>
              {isLast && localP > 0.7 && (
                <line
                  x1={-256}
                  y1={y + 12}
                  x2={-48}
                  y2={y + 10}
                  stroke="#B91C1C"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}
      </g>
    </g>
  );
};

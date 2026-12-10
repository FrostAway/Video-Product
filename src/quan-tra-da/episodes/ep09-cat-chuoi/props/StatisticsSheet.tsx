import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';
import { clamp01, OUTLINE } from './math';

/** Size in rig units (drawn in a character's `torsoFront` slot, so it scales with them). */
export const SHEET_W = 118;
export const SHEET_H = 128;

const BAR_X = [-34, -17, 0, 17, 34];

/**
 * Printed side: title, five EXACTLY equal bars with an "H" under each, arrow over the first one.
 * `ink` draws everything in one colour (the show-through on the back).
 */
const Chart: React.FC<{ ink?: string }> = ({ ink }) => (
  <g fontFamily={VIETNAMESE_FONT_FAMILY} fontWeight={900}>
    {/* Kept to the SCREEN-LEFT side so the fist on the right corner never covers it. */}
    <text x={-54} y={-44} fill={ink ?? '#C62828'} fontSize={15} transform="rotate(-5 -54 -44) skewX(-6)">
      THỐNG KÊ
    </text>
    <path d="M -47 -34 L -47 36 L 50 36" fill="none" stroke={ink ?? '#1C1C1C'} strokeWidth={3.2} strokeLinecap="round" />
    {BAR_X.map((x) => (
      <React.Fragment key={x}>
        <rect x={x - 5.5} y={-6} width={11} height={42} fill={ink ?? '#D94B3D'} />
        <text x={x} y={55} fill={ink ?? '#1C1C1C'} fontSize={17} textAnchor="middle">
          H
        </text>
      </React.Fragment>
    ))}
    <path
      d="M -34 -10 L -33.5 -29 M -40 -22 L -33.5 -30 L -27 -23"
      fill="none"
      stroke={ink ?? '#2E9E4F'}
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

/**
 * Hùng's statistics sheet, centred on (0, 0).
 * `sag` 0 = `held_flat` (viewer sees the plain back) → 1 = `sagging` (turned, chart visible).
 * The turn squashes about `pivotX`, so a corner held there stays in the hand.
 */
export const StatisticsSheet: React.FC<{ sag: number; pivotX?: number }> = ({ sag, pivotX = 0 }) => {
  const s = clamp01(sag);
  const turned = s >= 0.5;
  const turnScale = Math.max(0.06, Math.abs(Math.cos(Math.PI * s)));
  return (
    <g data-prop="statistics-sheet" transform={`translate(${pivotX} 0) scale(${turnScale} 1) translate(${-pivotX} 0)`}>
      <path
        d={`M ${-SHEET_W / 2} ${-SHEET_H / 2} Q 0 ${-SHEET_H / 2 + s * 10} ${SHEET_W / 2} ${-SHEET_H / 2}
            L ${SHEET_W / 2} ${SHEET_H / 2} Q 0 ${SHEET_H / 2 + s * 7} ${-SHEET_W / 2} ${SHEET_H / 2} Z`}
        fill="#FAFAFA"
        stroke={OUTLINE}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {turned ? (
        <Chart />
      ) : (
        /* The print bleeding through from the other side: mirrored and very faint. */
        <g transform="scale(-1 1)" opacity={0.12}>
          <Chart ink="#8A8A8A" />
        </g>
      )}
    </g>
  );
};

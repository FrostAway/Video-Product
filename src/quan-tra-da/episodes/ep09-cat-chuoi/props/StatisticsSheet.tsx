import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';
import { clamp01, OUTLINE } from './math';

/** A4 size in rig units (drawn in a character's `torsoFront` slot, so it scales with them). */
export const SHEET_W = 106;
export const SHEET_H = 140;

const BAR_X = [-30, -15, 0, 15, 30];

/** Printed side: title, five EXACTLY equal bars with an "H" under each, arrow over the first one. */
const Chart: React.FC = () => (
  <g fontFamily={VIETNAMESE_FONT_FAMILY} fontWeight={900}>
    <text x={-45} y={-47} fill="#C62828" fontSize={15} transform="rotate(-5 -45 -47) skewX(-6)">
      THỐNG KÊ
    </text>
    <path d="M -42 -36 L -42 38 L 44 38" fill="none" stroke="#1C1C1C" strokeWidth={3.2} strokeLinecap="round" />
    {BAR_X.map((x) => (
      <React.Fragment key={x}>
        <rect x={x - 5} y={-8} width={10} height={46} fill="#D94B3D" />
        <text x={x} y={52} fill="#1C1C1C" fontSize={11} textAnchor="middle">
          H
        </text>
      </React.Fragment>
    ))}
    <path
      d="M -30 -13 L -29.5 -31 M -36 -24 L -29.5 -32 L -23 -25"
      fill="none"
      stroke="#2E9E4F"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

/**
 * Hùng's statistics sheet, centred on (0, 0).
 * `sag` 0 = `held_flat` (viewer sees the plain back) → 1 = `sagging` (droops and turns, chart visible).
 */
export const StatisticsSheet: React.FC<{ sag: number }> = ({ sag }) => {
  const s = clamp01(sag);
  const turned = s >= 0.5;
  const turnScale = Math.max(0.06, Math.abs(Math.cos(Math.PI * s)));
  const droop = s * 10;
  return (
    <g data-prop="statistics-sheet" transform={`translate(0 ${droop}) rotate(${s * 7}) scale(${turnScale} 1)`}>
      <path
        d={`M ${-SHEET_W / 2} ${-SHEET_H / 2} Q 0 ${-SHEET_H / 2 + s * 12} ${SHEET_W / 2} ${-SHEET_H / 2}
            L ${SHEET_W / 2} ${SHEET_H / 2} Q 0 ${SHEET_H / 2 + s * 7} ${-SHEET_W / 2} ${SHEET_H / 2} Z`}
        fill={turned ? '#FAFAFA' : '#EDEDEA'}
        stroke={OUTLINE}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {turned && (
        <g transform={`translate(0 ${s * 6})`}>
          <Chart />
        </g>
      )}
    </g>
  );
};

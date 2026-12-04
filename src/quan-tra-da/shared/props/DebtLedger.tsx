import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../Subtitle';

export const DEBT_LEDGER_ID = 'debt_ledger';

export interface DebtLedgerProps {
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * Chú Bảy's thin Vietnamese school-style notebook with cover label "SỔ NỢ".
 * Usable both on the counter and inside `customSlots.leftHand`/`rightHand`.
 */
export const DebtLedger: React.FC<DebtLedgerProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  strokeColor = '#1E1A18',
  strokeWidth = 2.8,
}) => {
  const outlineW = strokeWidth * 2;

  return (
    <g
      data-prop={DEBT_LEDGER_ID}
      transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}
    >
      {/* Pass 1: Thick outer silhouette */}
      <rect
        x={-22}
        y={-30}
        width={44}
        height={58}
        rx={4}
        fill="none"
        stroke={strokeColor}
        strokeWidth={outlineW}
        strokeLinejoin="round"
      />

      {/* Pass 2: Classic blue/teal school notebook cover */}
      <rect x={-22} y={-30} width={44} height={58} rx={4} fill="#3F6E8C" />
      {/* Spine tape */}
      <rect x={-22} y={-30} width={8} height={58} rx={2} fill="#2A4D63" />
      {/* White student label sticker */}
      <rect
        x={-10}
        y={-17}
        width={28}
        height={22}
        rx={3}
        fill="#F8F5EC"
        stroke={strokeColor}
        strokeWidth={1.6}
      />
      <text
        x={4}
        y={-3}
        textAnchor="middle"
        fill="#B91C1C"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={9.5}
        fontWeight={800}
      >
        SỔ NỢ
      </text>
      {/* Page thickness edge on bottom */}
      <rect
        x={-18}
        y={23}
        width={38}
        height={5}
        fill="#EFE9D8"
        stroke={strokeColor}
        strokeWidth={1.4}
      />
    </g>
  );
};

export interface DebtLedgerCloseUpProps {
  /** Heading printed at top of the open ledger page (default `"SỔ NỢ"`). */
  title?: string;
  /** Ordered handwritten entries shown on the open page. */
  entries?: readonly string[];
  /** Reveal progress 0..1 across entries (defaults to 1 = all visible). */
  progress?: number;
  /** Optional page paper fill (defaults to `#F8F5EC` for ep01). */
  paperColor?: string;
  /** Optional ruled line color (defaults to `#C5D5E4` for ep01). */
  lineColor?: string;
  /** Optional vertical red margin line color (omitted by default for ep01). */
  marginColor?: string;
  /** Optional index (0-based, fractional allowed) for pointing finger from bottom edge. */
  pointerIndex?: number;
  /** Skin fill color for the pointing finger (defaults to `#C98E62`). */
  pointerSkinColor?: string;
  /** Optional animated red pen underlines or circles over entries (S21). */
  redMarks?: readonly {
    type: 'underline' | 'circle';
    lineIndex: number;
    progress: number;
  }[];
}

/**
 * Full-frame 1080x1920 close-up insert view of Chú Bảy's "SỔ NỢ" open page.
 */
export const DebtLedgerCloseUp: React.FC<DebtLedgerCloseUpProps> = ({
  title = 'SỔ NỢ',
  entries = [],
  progress = 1,
  paperColor = '#F8F5EC',
  lineColor = '#C5D5E4',
  marginColor,
  pointerIndex,
  pointerSkinColor = '#C98E62',
  redMarks,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  const step = entries.length > 0 ? 1 / entries.length : 1;

  return (
    <g data-prop={`${DEBT_LEDGER_ID}_closeup`}>
      <rect x={0} y={0} width={1080} height={1920} fill="#1E242E" opacity={0.92} />
      <g transform="translate(540, 920) rotate(-2)">
        <rect
          x={-410}
          y={-320}
          width={840}
          height={680}
          rx={24}
          fill="rgba(0,0,0,0.35)"
          transform="translate(16, 20)"
        />
        <rect
          x={-420}
          y={-330}
          width={840}
          height={680}
          rx={20}
          fill="#3F6E8C"
          stroke="#1E1A18"
          strokeWidth={10}
        />
        <rect
          x={-392}
          y={-302}
          width={784}
          height={624}
          rx={8}
          fill={paperColor}
          stroke="#1E1A18"
          strokeWidth={7}
        />
        {marginColor && (
          <line
            x1={-295}
            y1={-300}
            x2={-295}
            y2={320}
            stroke={marginColor}
            strokeWidth={4}
          />
        )}
        <text
          x={0}
          y={-215}
          textAnchor="middle"
          fill="#B91C1C"
          fontFamily={VIETNAMESE_FONT_FAMILY}
          fontSize={52}
          fontWeight={800}
        >
          {title}
        </text>
        <line
          x1={-320}
          y1={-185}
          x2={320}
          y2={-185}
          stroke="#B91C1C"
          strokeWidth={4}
        />
        {entries.map((line, idx) => {
          const lineAlpha = Math.max(0, Math.min(1, (p - idx * step) / (step * 0.6)));
          const y = -90 + idx * 110;
          return (
            <g key={idx}>
              <line
                x1={-330}
                y1={y + 22}
                x2={330}
                y2={y + 22}
                stroke={lineColor}
                strokeWidth={2.5}
              />
              <text
                x={marginColor ? -275 : -310}
                y={y}
                fill="#2B3A67"
                fontFamily={VIETNAMESE_FONT_FAMILY}
                fontSize={42}
                fontWeight={700}
                opacity={lineAlpha}
              >
                {line}
              </text>
            </g>
          );
        })}
        {redMarks?.map((mark, idx) => {
          const mp = Math.max(0, Math.min(1, mark.progress));
          if (mp <= 0) return null;
          const y = -90 + mark.lineIndex * 110;
          if (mark.type === 'underline') {
            const d = `M -280 ${y + 12} Q -180 ${y + 16}, -80 ${y + 12} T 138 ${y + 13}`;
            const len = 430;
            return (
              <path
                key={`red-ul-${idx}`}
                d={d}
                fill="none"
                stroke="#C0392B"
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - mp)}
              />
            );
          }
          // Quick hand-drawn circle around "21.000đ" on the line
          const cx = 36;
          const cy = y - 12;
          const d = `M ${cx - 98} ${cy + 4} C ${cx - 102} ${cy - 30}, ${cx + 96} ${cy - 34}, ${cx + 102} ${cy + 2} C ${cx + 106} ${cy + 34}, ${cx - 90} ${cy + 34}, ${cx - 94} ${cy - 2}`;
          const len = 500;
          return (
            <path
              key={`red-cir-${idx}`}
              d={d}
              fill="none"
              stroke="#C0392B"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - mp)}
            />
          );
        })}
      </g>
      {pointerIndex !== undefined && (
        (() => {
          const tipX = 760;
          const tipY = 920 + (-90 + pointerIndex * 110) + 14;
          const baseX = 880;
          const baseY = 1960;
          return (
            <g data-prop="debt_ledger_pointer_finger">
              <line
                x1={baseX}
                y1={baseY}
                x2={tipX + 18}
                y2={tipY + 28}
                stroke="#1E1A18"
                strokeWidth={66}
                strokeLinecap="round"
              />
              <line
                x1={baseX}
                y1={baseY}
                x2={tipX + 18}
                y2={tipY + 28}
                stroke={pointerSkinColor}
                strokeWidth={52}
                strokeLinecap="round"
              />
              <circle
                cx={tipX + 8}
                cy={tipY + 12}
                r={26}
                fill={pointerSkinColor}
                stroke="#1E1A18"
                strokeWidth={7}
              />
              <path
                d={`M ${tipX - 6} ${tipY + 6} Q ${tipX + 8} ${tipY - 2}, ${tipX + 20} ${tipY + 8}`}
                fill="#E8C2A0"
                stroke="#1E1A18"
                strokeWidth={3}
              />
            </g>
          );
        })()
      )}
    </g>
  );
};

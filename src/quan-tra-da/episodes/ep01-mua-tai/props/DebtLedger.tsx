import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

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

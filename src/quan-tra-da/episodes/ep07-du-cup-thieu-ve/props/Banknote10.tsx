import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export interface Banknote10Props {
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
}

/**
 * Stylised "10" banknote (S40): light green #8CC9A0, border #5E9E74,
 * only the number "10" and a simple wave pattern (no portrait, no emblem).
 */
export const Banknote10: React.FC<Banknote10Props> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
}) => (
  <g
    data-prop="ep07-banknote-10"
    transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}
  >
    <rect
      x={-26}
      y={-13}
      width={52}
      height={26}
      rx={3}
      fill="#8CC9A0"
      stroke="#1E1A18"
      strokeWidth={2}
    />
    <rect
      x={-22}
      y={-9}
      width={44}
      height={18}
      rx={2}
      fill="none"
      stroke="#5E9E74"
      strokeWidth={1.6}
    />
    <path
      d="M -18 2 Q -10 -4 -2 2 T 14 2"
      fill="none"
      stroke="#5E9E74"
      strokeWidth={1.6}
      strokeLinecap="round"
    />
    <text
      x={0}
      y={4.5}
      textAnchor="middle"
      fill="#265A38"
      fontSize={12}
      fontWeight={900}
      fontFamily={VIETNAMESE_FONT_FAMILY}
    >
      10
    </text>
  </g>
);

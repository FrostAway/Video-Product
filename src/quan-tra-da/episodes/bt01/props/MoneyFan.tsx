import React from 'react';
import { STALL_STYLE } from '../../../sets/tra_da_stall/anchors';

export interface MoneyFanProps {
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  /** Number of stylized bills in the fan (6–8, default 7). */
  billCount?: number;
}

/**
 * Khải's fanned stack of 6–8 stylized pale-green rectangles (`#8CC97A`, border `#5E9B4E`, faint wavy pattern).
 * Deliberately abstract — does NOT imitate any real banknote (no portrait, denomination, or emblem).
 */
export const MoneyFan: React.FC<MoneyFanProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  billCount = 7,
}) => {
  const stroke = STALL_STYLE.strokeColor;
  const count = Math.max(6, Math.min(8, billCount));
  const spreadDeg = 68;

  return (
    <g
      data-prop="khai_money_fan"
      transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}
    >
      {Array.from({ length: count }, (_, idx) => {
        const angle = -spreadDeg / 2 + (idx / (count - 1)) * spreadDeg;
        return (
          <g key={idx} transform={`rotate(${angle})`}>
            <rect
              x={-18}
              y={-76}
              width={36}
              height={76}
              rx={4}
              fill="#8CC97A"
              stroke={stroke}
              strokeWidth={2.4}
            />
            <rect
              x={-13}
              y={-71}
              width={26}
              height={66}
              rx={2}
              fill="none"
              stroke="#5E9B4E"
              strokeWidth={1.8}
            />
            {/* Faint wavy geometric pattern */}
            <path
              d="M -9 -56 Q 0 -62, 9 -56 M -9 -40 Q 0 -46, 9 -40 M -9 -24 Q 0 -30, 9 -24"
              fill="none"
              stroke="#5E9B4E"
              strokeWidth={1.5}
              opacity={0.7}
            />
          </g>
        );
      })}
    </g>
  );
};

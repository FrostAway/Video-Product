import React from 'react';

export interface LucDrapedShirtProps {
  x: number;
  y: number;
  scale?: number;
  strokeColor?: string;
}

/**
 * Crumpled red/white raglan shirt (`#D23B32` body, `#F5F2EA` sleeves) draped on Lực's lap
 * when `layeredTeeOuterState === 'off'`.
 */
export const LucDrapedShirt: React.FC<LucDrapedShirtProps> = ({
  x,
  y,
  scale = 1,
  strokeColor = '#1E1A18',
}) => {
  return (
    <g
      data-prop="luc_draped_shirt"
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Crumpled red body */}
      <path
        d="M -38 -6 Q -18 -18, 12 -14 Q 36 -10, 42 4 Q 34 18, 8 16 Q -22 20, -40 8 Z"
        fill="#D23B32"
        stroke={strokeColor}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      {/* White raglan sleeve folds */}
      <path
        d="M -38 2 Q -48 -8, -32 -14 Q -20 -10, -24 4 Z"
        fill="#F5F2EA"
        stroke={strokeColor}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <path
        d="M 22 -12 Q 44 -14, 46 4 Q 32 10, 22 2 Z"
        fill="#F5F2EA"
        stroke={strokeColor}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      {/* Crumple creases */}
      <path
        d="M -18 -2 Q -2 4, 14 -3 M -10 8 Q 4 11, 20 6"
        fill="none"
        stroke="#9B251E"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </g>
  );
};

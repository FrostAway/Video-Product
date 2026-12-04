import React from 'react';

export interface CrowSilhouetteProps {
  x: number;
  y: number;
  wingUp: boolean;
  scale?: number;
}

/**
 * Simple black crow silhouette `#1A1A1A` with 2-frame wing flap loop,
 * flying from SCREEN-LEFT to SCREEN-RIGHT.
 */
export const CrowSilhouette: React.FC<CrowSilhouetteProps> = ({
  x,
  y,
  wingUp,
  scale = 1,
}) => (
  <g
    data-prop="crow_silhouette"
    transform={`translate(${x}, ${y}) scale(${scale})`}
  >
    {/* Body + head + beak facing SCREEN-RIGHT */}
    <path
      d="M -22 4 Q -6 -4, 14 0 Q 22 -4, 28 -2 L 35 1 L 27 4 Q 18 8, 4 9 Q -12 10, -28 13 L -22 4 Z"
      fill="#1A1A1A"
    />
    {/* 2-frame flapping wing */}
    {wingUp ? (
      <path
        d="M -6 1 Q -18 -26, -4 -30 Q 8 -22, 10 0 Z"
        fill="#1A1A1A"
      />
    ) : (
      <path
        d="M -6 5 Q -14 26, -2 28 Q 8 20, 8 6 Z"
        fill="#1A1A1A"
      />
    )}
  </g>
);

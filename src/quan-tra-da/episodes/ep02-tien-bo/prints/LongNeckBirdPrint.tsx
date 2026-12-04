import React from 'react';

export interface LongNeckBirdPrintProps {
  scale?: number;
}

/**
 * Minh's T-shirt print (K1): stylized long-neck bird standing in profile,
 * S-curved neck, folded wings, no shield, no text; color #F7E9C8.
 */
export const LongNeckBirdPrint: React.FC<LongNeckBirdPrintProps> = ({
  scale = 1.45,
}) => (
  <g data-print="long_neck_bird" transform={`scale(${scale})`}>
    {/* Body & folded wing silhouette */}
    <path
      d="M -10 8 C -14 2, -12 -6, -4 -10 C 0 -12, 2 -16, 0 -21 C -2 -25, 3 -28, 7 -26 L 12 -25 L 7 -22 C 6 -16, 9 -10, 12 -3 C 15 4, 10 12, 2 14 L -8 15 Z"
      fill="#F7E9C8"
    />
    {/* Folded wing feather notch */}
    <path
      d="M -6 3 Q 2 0, 8 4 M -4 8 Q 3 6, 7 9"
      fill="none"
      stroke="#E0202E"
      strokeWidth={1.6}
      strokeLinecap="round"
    />
    {/* Slender legs */}
    <path
      d="M -2 14 L -3 24 M -6 24 L 0 24 M 4 13 L 5 24 M 2 24 L 8 24"
      fill="none"
      stroke="#F7E9C8"
      strokeWidth={2.2}
      strokeLinecap="round"
    />
  </g>
);

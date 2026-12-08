import React from 'react';

/**
 * Cường's T-shirt chest print: navy (#1B2A4A) rooster silhouette (clear comb and curved tail)
 * standing on a navy/white hexagon football. No crest, no text. Centered at (0, 0).
 */
export const RoosterBallPrint: React.FC = () => (
  <g data-print="rooster_ball">
    {/* Rooster silhouette (#1B2A4A) perched on top of the ball */}
    <path
      d="M -2 -26 C -6 -30, -2 -36, 2 -32 C 4 -37, 9 -35, 8 -29 C 12 -31, 14 -26, 10 -23 L 15 -20 L 10 -18 C 12 -10, 10 -2, 4 2 L 6 10 L -4 10 L -3 2 C -12 0, -18 -6, -22 -14 C -26 -22, -20 -30, -14 -24 C -18 -20, -16 -12, -10 -10 C -8 -16, -6 -22, -2 -26 Z"
      fill="#1B2A4A"
    />
    {/* Football beneath the rooster: white base + navy hexagon panels */}
    <circle cx={0} cy={22} r={14} fill="#FFFFFF" stroke="#1B2A4A" strokeWidth={2.4} />
    <polygon points="0,16 5,20 3,26 -3,26 -5,20" fill="#1B2A4A" />
    <path
      d="M 0 16 L 0 9 M 5 20 L 12 17 M 3 26 L 8 33 M -3 26 L -8 33 M -5 20 L -12 17"
      stroke="#1B2A4A"
      strokeWidth={1.6}
    />
  </g>
);

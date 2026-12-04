import React from 'react';

export interface MagpiePrintProps {
  scale?: number;
}

/**
 * Lực's Ep02 T-shirt print: magpie with spread wings and long tail,
 * black & white with grey outline #9A9A9A, no shield, no text.
 */
export const MagpiePrint: React.FC<MagpiePrintProps> = ({ scale = 1 }) => (
  <g data-print="magpie_print" transform={`scale(${scale})`}>
    {/* Spread wings */}
    <path
      d="M 0 -4 C -10 -16, -24 -18, -28 -10 C -22 -4, -14 0, -4 2 Z"
      fill="#1A1A1A"
      stroke="#9A9A9A"
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
    <path
      d="M 0 -4 C 10 -16, 24 -18, 28 -10 C 22 -4, 14 0, 4 2 Z"
      fill="#1A1A1A"
      stroke="#9A9A9A"
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
    {/* White wing patches */}
    <ellipse cx={-13} cy={-8} rx={6} ry={3} fill="#F5F5F5" transform="rotate(20 -13 -8)" />
    <ellipse cx={13} cy={-8} rx={6} ry={3} fill="#F5F5F5" transform="rotate(-20 13 -8)" />
    {/* Long tail */}
    <path
      d="M -3 6 L 3 6 L 6 26 L 0 23 L -6 26 Z"
      fill="#1A1A1A"
      stroke="#9A9A9A"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
    {/* Body & white belly */}
    <ellipse
      cx={0}
      cy={0}
      rx={6.5}
      ry={9}
      fill="#1A1A1A"
      stroke="#9A9A9A"
      strokeWidth={1.6}
    />
    <ellipse cx={0} cy={2} rx={4.2} ry={5.5} fill="#F5F5F5" />
    {/* Head & beak */}
    <circle cx={0} cy={-11} r={4.5} fill="#1A1A1A" stroke="#9A9A9A" strokeWidth={1.5} />
    <polygon points="4,-12 9,-10.5 4,-9" fill="#9A9A9A" />
  </g>
);

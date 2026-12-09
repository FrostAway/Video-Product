import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

/** TV screen text in the set's 100x68 local viewport: text only, no logos or images. */
export const Ep09TvScreen: React.FC<{ scene: 1 | 2 }> = ({ scene }) => (
  <g fontFamily={VIETNAMESE_FONT_FAMILY} fontWeight={800} textAnchor="middle">
    <rect width={100} height={68} fill="#0B2A5B" />
    <rect x={2} y={2} width={96} height={64} fill="none" stroke="#163E80" strokeWidth={3} />
    <rect x={4} y={6} width={92} height={15} fill="#C62828" />
    {scene === 1 ? (
      <>
        <text x={50} y={17} fill="#FFD600" fontSize={11}>C1</text>
        <text x={50} y={38} fill="#FFFFFF" fontSize={9} textLength={90} lengthAdjust="spacingAndGlyphs">
          ARSENAL – REAL MADRID
        </text>
        <text x={50} y={55} fill="#FFD600" fontSize={11}>3H SÁNG MAI</text>
      </>
    ) : (
      <>
        <text x={50} y={17} fill="#FFFFFF" fontSize={10}>FULL TIME</text>
        <text x={50} y={46} fill="#FFFFFF" fontSize={8} textLength={92} lengthAdjust="spacingAndGlyphs">
          ARSENAL <tspan fill="#FFD600" fontSize={10.4}>2–4</tspan> REAL MADRID
        </text>
      </>
    )}
  </g>
);

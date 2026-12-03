import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export const TV_SCOREBOARD_ID = 'tv_scoreboard';

/**
 * Episode 1 TV screen content for `TraDaStall`'s `tvScreen` slot (100x68 local viewport):
 * dark `#1A2533`, bold white `"ARSENAL 2-2 MAN CITY"`, light CRT scanlines.
 * Text only, no club logos.
 */
export const TvScoreboard: React.FC = () => {
  return (
    <g data-screen={TV_SCOREBOARD_ID}>
      <rect x={0} y={0} width={100} height={68} fill="#1A2533" />

      {/* Scoreboard text only (no logos) */}
      <text
        x={50}
        y={29}
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={8.2}
        fontWeight={800}
      >
        ARSENAL 2-2
      </text>
      <text
        x={50}
        y={44}
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={8.2}
        fontWeight={800}
      >
        MAN CITY
      </text>

      {/* Light CRT scanlines */}
      {Array.from({ length: 17 }).map((_, i) => (
        <line
          key={i}
          x1={0}
          y1={i * 4 + 2}
          x2={100}
          y2={i * 4 + 2}
          stroke="#0C121A"
          strokeWidth={1.1}
          opacity={0.38}
        />
      ))}
    </g>
  );
};

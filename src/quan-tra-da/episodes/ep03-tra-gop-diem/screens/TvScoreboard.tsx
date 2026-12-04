import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export const EP03_TV_SCOREBOARD_ID = 'ep03_tv_scoreboard';

/**
 * Episode 3 TV screen content for `TraDaStall`'s `tvScreen` slot (100x68 local viewport):
 * dark `#1A2533`, bold white `"BRENTFORD 1-1 ARSENAL"`, light CRT scanlines.
 */
export const Ep03TvScoreboard: React.FC = () => {
  return (
    <g data-screen={EP03_TV_SCOREBOARD_ID}>
      <rect x={0} y={0} width={100} height={68} fill="#1A2533" />
      <text
        x={50}
        y={29}
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={7.6}
        fontWeight={800}
      >
        BRENTFORD 1-1
      </text>
      <text
        x={50}
        y={44}
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={8.0}
        fontWeight={800}
      >
        ARSENAL
      </text>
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

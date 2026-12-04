import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from '../../../shared/Subtitle';

export const EP02_TV_SCOREBOARD_ID = 'ep02_tv_scoreboard';

/**
 * Episode 2 TV screen content for `TraDaStall`'s `tvScreen` slot (100x68 local viewport):
 * dark `#1A2533`, bold white `"NEWCASTLE 2–1 MAN UTD"`, light CRT scanlines.
 */
export const Ep02TvScoreboard: React.FC = () => {
  return (
    <g data-screen={EP02_TV_SCOREBOARD_ID}>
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
        NEWCASTLE 2–1
      </text>
      <text
        x={50}
        y={44}
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily={VIETNAMESE_FONT_FAMILY}
        fontSize={7.8}
        fontWeight={800}
      >
        MAN UTD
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

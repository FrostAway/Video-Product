import React from 'react';
import { VIETNAMESE_FONT_FAMILY } from './Subtitle';

export const Scoreboard: React.FC<{ id: string; score: string; opponent: string }> = ({
  id, score, opponent,
}) => {
  return (
    <g data-screen={id}>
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
        {score}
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
        {opponent}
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

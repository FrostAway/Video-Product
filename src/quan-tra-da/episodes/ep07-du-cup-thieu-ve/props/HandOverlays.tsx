import React from 'react';

/**
 * S07: Phong's two fingers (CHAR-RIGHT hand, no "MỚI" tag since tag is on CHAR-LEFT cuff)
 * entering from the SCREEN-RIGHT edge of the CU hung frame, wagging slightly with speech.
 */
export const PhongTwoFingersOverlay: React.FC<{
  x: number;
  y: number;
  scale?: number;
  timeSec: number;
}> = ({ x, y, scale = 1, timeSec }) => {
  const wagDeg = Math.sin(timeSec * 14) * 5;
  const wagY = Math.sin(timeSec * 14) * 4;

  return (
    <g
      data-overlay="ep07-s07-phong-fingers"
      transform={`translate(${x}, ${y + wagY}) rotate(${wagDeg}) scale(${scale})`}
    >
      {/* Windbreaker sleeve (#173A8C) extending off SCREEN-RIGHT */}
      <path
        d="M 38 -20 L 240 -26 L 240 30 L 38 24 Z"
        fill="#173A8C"
        stroke="#1E1A18"
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {/* 4-finger simple hand (#F0C6A0), 2 fingers raised (V / 2-count) */}
      <g fill="#F0C6A0" stroke="#1E1A18" strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
        <path d="M 10 -18 Q 32 -22 42 -12 L 42 18 Q 28 26 8 20 Q -6 14 -4 -2 Z" />
        <path d="M 4 -14 L -34 -34 Q -40 -36 -38 -28 L -4 -4 Z" />
        <path d="M -2 -2 L -42 -14 Q -48 -14 -45 -6 L -6 8 Z" />
        <rect x={2} y={8} width={18} height={11} rx={5} />
        <path d="M 14 -14 Q 2 -14 -2 -4 Q 6 0 18 -4 Z" />
      </g>
    </g>
  );
};

import React from 'react';

export interface OldRadioProps {
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * Ông Sáu's old wood-case transistor radio (#7B4A2A, speaker grille #C9B79C,
 * knobs #2E2E2E, silver antenna #BFC4C8 extended and tilted 30°).
 */
export const OldRadio: React.FC<OldRadioProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  strokeColor = '#1E1A18',
  strokeWidth = 2.6,
}) => {
  const outlineW = strokeWidth * 2;
  return (
    <g
      data-prop="old_radio"
      transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${scale})`}
    >
      {/* Extended silver antenna tilted 30° */}
      <g transform="translate(18, -16) rotate(30)">
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={-44}
          stroke={strokeColor}
          strokeWidth={4.4}
          strokeLinecap="round"
        />
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={-44}
          stroke="#BFC4C8"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <circle cx={0} cy={-45} r={2.8} fill="#BFC4C8" stroke={strokeColor} strokeWidth={1.4} />
      </g>
      {/* Pass 1: Wood case outline */}
      <rect
        x={-26}
        y={-17}
        width={52}
        height={32}
        rx={4}
        fill="none"
        stroke={strokeColor}
        strokeWidth={outlineW}
      />
      {/* Pass 2: Wood case fill */}
      <rect x={-26} y={-17} width={52} height={32} rx={4} fill="#7B4A2A" />
      {/* Speaker grille */}
      <rect
        x={-22}
        y={-13}
        width={30}
        height={24}
        rx={2}
        fill="#C9B79C"
        stroke={strokeColor}
        strokeWidth={1.6}
      />
      {[-8, -3, 2, 7].map((gy) => (
        <line
          key={gy}
          x1={-19}
          y1={gy}
          x2={5}
          y2={gy}
          stroke="#8C7B65"
          strokeWidth={1.4}
        />
      ))}
      {/* Tuning dial + knobs */}
      <rect x={12} y={-12} width={10} height={8} rx={1.5} fill="#EAE3D2" stroke={strokeColor} strokeWidth={1.2} />
      <circle cx={17} cy={1} r={3.4} fill="#2E2E2E" stroke={strokeColor} strokeWidth={1.2} />
      <circle cx={17} cy={9.5} r={3.4} fill="#2E2E2E" stroke={strokeColor} strokeWidth={1.2} />
    </g>
  );
};

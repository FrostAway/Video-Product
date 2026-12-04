import React from 'react';

export interface BambooCaneProps {
  scale?: number;
  length?: number;
  rotationDeg?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * Ông Sáu's bamboo cane (#B8935A, nodes #8C6B3C), held in CHAR-LEFT hand
 * with `(0, 0)` at the grip handle and tip extending downward to the pavement.
 */
export const BambooCane: React.FC<BambooCaneProps> = ({
  scale = 1,
  length = 158,
  rotationDeg = 0,
  strokeColor = '#1E1A18',
  strokeWidth = 2.6,
}) => {
  const outlineW = strokeWidth * 2;
  const nodes = [0.22, 0.45, 0.68, 0.88].map((r) => Math.round(length * r));
  return (
    <g
      data-prop="bamboo_cane"
      transform={`rotate(${rotationDeg}) scale(${scale})`}
    >
      {/* Pass 1: Curved crook handle + shaft outline */}
      <path
        d={`M -16 6 C -16 -10, 4 -10, 4 4 L 4 ${length}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth={8 + outlineW}
        strokeLinecap="round"
      />
      {/* Pass 2: Bamboo fill */}
      <path
        d={`M -16 6 C -16 -10, 4 -10, 4 4 L 4 ${length}`}
        fill="none"
        stroke="#B8935A"
        strokeWidth={7.5}
        strokeLinecap="round"
      />
      {/* Bamboo nodes */}
      {nodes.map((ny) => (
        <line
          key={ny}
          x1={-1}
          y1={ny}
          x2={9}
          y2={ny}
          stroke="#8C6B3C"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      ))}
      {/* Rubber tip */}
      <rect
        x={0}
        y={length - 7}
        width={8}
        height={9}
        rx={2}
        fill="#2E2E2E"
        stroke={strokeColor}
        strokeWidth={1.6}
      />
    </g>
  );
};

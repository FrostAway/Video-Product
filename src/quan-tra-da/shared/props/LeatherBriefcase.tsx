import React from 'react';

export interface LeatherBriefcaseProps {
  scale?: number;
  rotationDeg?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * Khải's leather briefcase (#6B3F24, stitching #A0714C, gold clasp #E3B341),
 * designed to sit tucked under CHAR-LEFT arm via `customSlots.leftHand`.
 */
export const LeatherBriefcase: React.FC<LeatherBriefcaseProps> = ({
  scale = 1,
  rotationDeg = 0,
  strokeColor = '#1E1A18',
  strokeWidth = 2.6,
}) => {
  const outlineW = strokeWidth * 2;
  return (
    <g
      data-prop="leather_briefcase"
      transform={`rotate(${rotationDeg}) scale(${scale})`}
    >
      {/* Handle */}
      <path
        d="M -10 -20 Q -10 -28, 0 -28 Q 10 -28, 10 -20"
        fill="none"
        stroke={strokeColor}
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      {/* Pass 1: Outer silhouette */}
      <rect
        x={-28}
        y={-20}
        width={56}
        height={38}
        rx={5}
        fill="none"
        stroke={strokeColor}
        strokeWidth={outlineW}
      />
      {/* Pass 2: Leather body */}
      <rect x={-28} y={-20} width={56} height={38} rx={5} fill="#6B3F24" />
      {/* Top flap */}
      <path
        d="M -28 -16 Q 0 -6, 28 -16 L 28 -20 Q 0 -20, -28 -20 Z"
        fill="#59331C"
        stroke={strokeColor}
        strokeWidth={1.8}
      />
      {/* Stitching */}
      <rect
        x={-24}
        y={-16}
        width={48}
        height={30}
        rx={3}
        fill="none"
        stroke="#A0714C"
        strokeWidth={1.3}
        strokeDasharray="3 3"
      />
      {/* Gold clasp */}
      <rect
        x={-5}
        y={-9}
        width={10}
        height={9}
        rx={2}
        fill="#E3B341"
        stroke={strokeColor}
        strokeWidth={1.6}
      />
    </g>
  );
};

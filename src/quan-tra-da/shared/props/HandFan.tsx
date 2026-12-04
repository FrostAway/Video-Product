import React from 'react';

export const HAND_FAN_ID = 'hand_fan';

export interface HandFanProps {
  scale?: number;
  rotationDeg?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * Woven Vietnamese bamboo hand fan (quạt nan) for Chú Bảy.
 * Origin (0, 0) is the short bamboo handle grip so it plugs cleanly into
 * `customSlots.leftHand`/`rightHand` and works with `fan_self_up` / `fan_self_down`.
 */
export const HandFan: React.FC<HandFanProps> = ({
  scale = 1,
  rotationDeg = 0,
  strokeColor = '#1E1A18',
  strokeWidth = 2.8,
}) => {
  const outlineW = strokeWidth * 2;
  const bladePath =
    'M -4 -10 C -26 -14, -34 -42, -22 -60 C -10 -74, 14 -74, 24 -58 C 34 -42, 26 -14, 4 -10 Z';

  return (
    <g
      data-prop={HAND_FAN_ID}
      transform={`rotate(${rotationDeg}) scale(${scale})`}
    >
      {/* Pass 1: Thick outer silhouette */}
      <g
        fill="none"
        stroke={strokeColor}
        strokeWidth={outlineW}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x={-4} y={-12} width={8} height={26} rx={3.5} />
        <path d={bladePath} />
      </g>

      {/* Pass 2: Flat cel fills */}
      {/* Bamboo handle */}
      <rect x={-4} y={-12} width={8} height={26} rx={3.5} fill="#A9864F" />
      {/* Woven blade (#D2B47C) */}
      <path d={bladePath} fill="#D2B47C" />

      {/* Woven bamboo crosshatch lines (#A9864F) */}
      <g stroke="#A9864F" strokeWidth={1.8} strokeLinecap="round">
        <line x1={-20} y1={-52} x2={18} y2={-22} />
        <line x1={-24} y1={-38} x2={12} y2={-14} />
        <line x1={-12} y1={-62} x2={24} y2={-34} />
        <line x1={20} y1={-52} x2={-18} y2={-22} />
        <line x1={24} y1={-38} x2={-12} y2={-14} />
        <line x1={12} y1={-62} x2={-24} y2={-34} />
      </g>

      {/* Inner binding trim along the rim */}
      <path
        d={bladePath}
        fill="none"
        stroke="#C49A52"
        strokeWidth={3}
        opacity={0.7}
      />
      {/* Red/brown thread wrap at neck */}
      <rect
        x={-5.5}
        y={-13}
        width={11}
        height={6}
        rx={2}
        fill="#A63A2E"
        stroke={strokeColor}
        strokeWidth={1.6}
      />
    </g>
  );
};

import React from 'react';
import { STALL_STYLE } from '../../../sets/tra_da_stall/anchors';
import { OldRadio } from '../../../shared/props/OldRadio';

export interface OngSauRadioArmProps {
  /** Entry progress 0..1 from SCREEN-LEFT edge (0 = off-screen, 1 = extended holding radio). */
  enterProgress?: number;
  /** Y position in 1920x1080 SVG coordinates (default fan height ≈ y 540). */
  y?: number;
  /** Optional scale (default 1.35). */
  scale?: number;
}

/**
 * Ông Sáu's thin forearm + hand entering from SCREEN-LEFT edge at fan height holding the shared `OldRadio`:
 * - Skin `#C68A5C`, yellow shirt cuff `#E8C547` showing from pale-yellow jacket sleeve `#E6D38A`.
 */
export const OngSauRadioArm: React.FC<OngSauRadioArmProps> = ({
  enterProgress = 1,
  y = 540,
  scale = 1.35,
}) => {
  if (enterProgress <= 0) return null;
  const stroke = STALL_STYLE.strokeColor;
  const x = -220 + Math.max(0, Math.min(1, enterProgress)) * 220;

  return (
    <g
      data-prop="ong_sau_radio_arm"
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {/* Pale-yellow jacket sleeve #E6D38A */}
      <path
        d="M -20 -26 L 94 -20 L 92 22 L -20 26 Z"
        fill="#E6D38A"
        stroke={stroke}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {/* Yellow shirt cuff #E8C547 peeking out */}
      <rect
        x={88}
        y={-18}
        width={18}
        height={36}
        rx={3}
        fill="#E8C547"
        stroke={stroke}
        strokeWidth={3}
      />
      {/* Thin forearm + hand (#C68A5C) */}
      <path
        d="M 104 -14 L 146 -12 Q 162 -10, 162 2 Q 162 14, 144 14 L 104 14 Z"
        fill="#C68A5C"
        stroke={stroke}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />

      {/* Shared OldRadio held upright in hand */}
      <OldRadio x={162} y={-20} scale={1.15} rotationDeg={-6} />

      {/* Fingers wrapping front lower edge of radio */}
      <rect x={144} y={-4} width={22} height={14} rx={5} fill="#C68A5C" stroke={stroke} strokeWidth={2.5} />
    </g>
  );
};

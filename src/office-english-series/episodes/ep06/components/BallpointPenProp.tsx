import React from 'react';

export interface BallpointPenPropProps {
  scale?: number;
  x?: number;
  y?: number;
  rotation?: number;
}

const STROKE = '#1E293B';

/**
 * Tier 2 Scene SVG Prop: Blue ballpoint pen for Maya's `customSlots.rightHand`.
 * Origin (0, 0) is near the mid-barrel grip.
 */
export const BallpointPenProp: React.FC<BallpointPenPropProps> = ({
  scale = 1,
  x = 0,
  y = 0,
  rotation = 0,
}) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Clicker button at top */}
      <rect
        x={-2.5}
        y={-32}
        width={5}
        height={7}
        rx={1.5}
        fill="#94A3B8"
        stroke={STROKE}
        strokeWidth={2.5}
      />
      {/* Blue Barrel */}
      <rect
        x={-4.5}
        y={-25}
        width={9}
        height={44}
        rx={3}
        fill="#1D4ED8"
        stroke={STROKE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Silver Pocket Clip */}
      <path
        d="M 4.5 -22 L 8.5 -22 L 8.5 -4"
        fill="none"
        stroke="#94A3B8"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Silver Tip Cone */}
      <polygon
        points="-4.5,19 4.5,19 1.5,31 -1.5,31"
        fill="#94A3B8"
        stroke={STROKE}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      {/* Fine Ballpoint Nib */}
      <line
        x1={0}
        y1={31}
        x2={0}
        y2={35}
        stroke={STROKE}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </g>
  );
};

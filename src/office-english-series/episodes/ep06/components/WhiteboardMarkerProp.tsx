import React from 'react';

export interface WhiteboardMarkerPropProps {
  scale?: number;
  x?: number;
  y?: number;
  rotation?: number;
}

const STROKE = '#1E293B';

/**
 * Tier 2 Scene SVG Prop: Whiteboard dry-erase marker for Richard's `customSlots.rightHand`.
 * Origin (0, 0) is near the mid-barrel grip.
 */
export const WhiteboardMarkerProp: React.FC<WhiteboardMarkerPropProps> = ({
  scale = 1,
  x = 0,
  y = 0,
  rotation = 0,
}) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* White Barrel */}
      <rect
        x={-6}
        y={-28}
        width={12}
        height={48}
        rx={3}
        fill="#FFFFFF"
        stroke={STROKE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Blue Stripe */}
      <rect
        x={-5.5}
        y={-12}
        width={11}
        height={18}
        fill="#2563EB"
        stroke={STROKE}
        strokeWidth={2}
      />
      {/* Black End Cap */}
      <rect
        x={-6}
        y={16}
        width={12}
        height={10}
        rx={2.5}
        fill="#0F172A"
        stroke={STROKE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Black Nib Collar & Tip */}
      <polygon
        points="-5,-28 5,-28 3,-36 -3,-36"
        fill="#0F172A"
        stroke={STROKE}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <polygon
        points="-2,-36 2,-36 1,-42 -1,-42"
        fill="#0F172A"
        stroke={STROKE}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </g>
  );
};

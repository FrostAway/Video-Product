import React from 'react';

export interface BlackMarkerProps {
  scale?: number;
  rotationDeg?: number;
}

/**
 * Tuấn's black felt-tip marker for `customSlots.leftHand`.
 * Origin `(0, 0)` is the grip center; nib tip points toward `(+20, -14)` (toward the board).
 */
export const BlackMarker: React.FC<BlackMarkerProps> = ({
  scale = 1,
  rotationDeg = -32,
}) => (
  <g
    data-prop="black_marker"
    transform={`rotate(${rotationDeg}) scale(${scale})`}
  >
    {/* Marker barrel */}
    <rect
      x={-18}
      y={-4.5}
      width={34}
      height={9}
      rx={3}
      fill="#1C1C1C"
      stroke="#1E1A18"
      strokeWidth={2}
    />
    {/* Subtle white label stripe */}
    <rect x={-10} y={-2.5} width={16} height={5} rx={1.5} fill="#E5E5E5" />
    {/* Tapered collar + felt nib */}
    <polygon
      points="16,-3.5 22,-1.8 22,1.8 16,3.5"
      fill="#3A3A3E"
      stroke="#1E1A18"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
    <polygon points="22,-1.6 26,0 22,1.6" fill="#1C1C1C" />
  </g>
);

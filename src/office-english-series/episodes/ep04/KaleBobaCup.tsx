import React from 'react';

export interface KaleBobaCupProps {
  scale?: number;
  x?: number;
  y?: number;
  rotation?: number;
}

const STROKE = '#1E293B';

/**
 * Tier 2 Scene SVG Prop: Clear plastic boba cup filled with thick dark kale-green
 * liquid, pale-green veggie foam, glossy black tapioca pearls, translucent dome lid,
 * and wide black boba straw. Origin (0, 0) is near the mid-grip of the cup.
 */
export const KaleBobaCup: React.FC<KaleBobaCupProps> = ({
  scale = 1,
  x = 0,
  y = 0,
  rotation = 0,
}) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Wide Black Boba Straw */}
      <path
        d="M 4 -48 L 14 -12 L 8 -12 L -2 -48 Z"
        fill={STROKE}
        stroke={STROKE}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <rect
        x={-2}
        y={-52}
        width={8}
        height={40}
        rx={2}
        transform="rotate(-10 2 -32)"
        fill={STROKE}
      />

      {/* Translucent Dome Lid */}
      <path
        d="M -20 -12 C -20 -30, 20 -30, 20 -12 Z"
        fill="#F8FAFC"
        fillOpacity={0.55}
        stroke={STROKE}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* Straw Inside Cup */}
      <line
        x1={3}
        y1={-12}
        x2={10}
        y2={30}
        stroke={STROKE}
        strokeWidth={5.5}
        strokeLinecap="round"
        opacity={0.78}
      />

      {/* Cup Outer Body */}
      <polygon
        points="-20,-12 20,-12 14,34 -14,34"
        fill="#E2E8F0"
        stroke={STROKE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />

      {/* Thick Dark Kale-Green Liquid */}
      <polygon
        points="-18,-6 18,-6 13,32 -13,32"
        fill="#15803D"
      />
      {/* Bottom Shade */}
      <polygon
        points="-15,16 15,16 13,32 -13,32"
        fill="#166534"
      />
      {/* Pale-Green Veggie Foam Top */}
      <ellipse cx={0} cy={-6} rx={18} ry={4.5} fill="#4ADE80" />

      {/* Glossy Black Tapioca Pearls */}
      {[
        [-8, 27],
        [-2, 28.5],
        [4, 27],
        [9, 28],
        [-5, 22],
        [2, 22.5],
      ].map(([px, py], i) => (
        <g key={i}>
          <circle cx={px} cy={py} r={3.1} fill="#0F172A" />
          <circle cx={px - 0.9} cy={py - 1} r={0.9} fill="#FFFFFF" opacity={0.85} />
        </g>
      ))}

      {/* Cup Rim & Crisp Outline */}
      <polygon
        points="-20,-12 20,-12 14,34 -14,34"
        fill="none"
        stroke={STROKE}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      <rect
        x={-22}
        y={-15}
        width={44}
        height={6}
        rx={3}
        fill="#E2E8F0"
        stroke={STROKE}
        strokeWidth={3}
      />
    </g>
  );
};

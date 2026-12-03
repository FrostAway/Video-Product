import React from 'react';
import { STALL_STYLE } from './anchors';

export const TEA_GLASS_ID = 'tea_glass';

export interface TeaGlassProps {
  /** Base center X on tabletop. */
  x?: number;
  /** Base bottom Y on tabletop. */
  y?: number;
  scale?: number;
  /** Tea fill level 0..1 (default 0.74). */
  fill?: number;
  /** Vertical jump offset in px (> 0 lifts glass upward for slap gag). */
  jump?: number;
  /** When true, tips the glass over with an amber spill puddle. */
  spilled?: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Short ribbed Vietnamese iced-tea glass: tea #C98A2B, ice cubes #EAF6FB.
 * Origin (0, 0) is bottom center resting on `LowTable`.
 */
export const TeaGlass: React.FC<TeaGlassProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  fill = 0.74,
  jump = 0,
  spilled = false,
}) => {
  const f = clamp01(fill);
  const stroke = STALL_STYLE.strokeColor;
  const sw = 3;
  const outlineW = sw * 2;
  const glassH = 42;
  const topHalfW = 16;
  const botHalfW = 12;
  const liquidH = glassH * 0.82 * f;
  const liquidTopY = -3 - liquidH;
  const liquidTopW = botHalfW + (topHalfW - botHalfW) * (liquidH / glassH);
  const glassPath = `M ${-topHalfW} ${-glassH} L ${topHalfW} ${-glassH} L ${botHalfW} 0 L ${-botHalfW} 0 Z`;

  return (
    <g
      data-prop={TEA_GLASS_ID}
      transform={`translate(${x}, ${y - jump}) scale(${scale * 0.9})`}
    >
      {spilled && (
        <ellipse
          cx={28}
          cy={-1}
          rx={32}
          ry={7.5}
          fill="#C98A2B"
          stroke={stroke}
          strokeWidth={2.2}
          opacity={0.9}
        />
      )}

      <g transform={spilled ? 'translate(8, -12) rotate(78)' : undefined}>
        {/* Pass 1: Thick outer outline */}
        <path
          d={glassPath}
          fill="none"
          stroke={stroke}
          strokeWidth={outlineW}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Pass 2: Glass body */}
        <path d={glassPath} fill="#E7F1F5" />

        {/* Amber iced tea (#C98A2B) */}
        {f > 0.02 && (
          <path
            d={`M ${-liquidTopW + 2} ${liquidTopY} L ${liquidTopW - 2} ${liquidTopY} L ${botHalfW - 2} -2 L ${-botHalfW + 2} -2 Z`}
            fill="#C98A2B"
          />
        )}

        {/* Ice cubes (#EAF6FB) */}
        {f > 0.18 && (
          <g>
            <rect
              x={-8}
              y={liquidTopY + 1}
              width={9}
              height={9}
              rx={2}
              transform={`rotate(-10 -4 ${liquidTopY + 5})`}
              fill="#EAF6FB"
              stroke={stroke}
              strokeWidth={1.6}
            />
            <rect
              x={1}
              y={liquidTopY + 2}
              width={8}
              height={8}
              rx={2}
              transform={`rotate(12 5 ${liquidTopY + 6})`}
              fill="#EAF6FB"
              stroke={stroke}
              strokeWidth={1.6}
            />
          </g>
        )}

        {/* Vertical ribbed glass flutes */}
        {[-6, 0, 6].map((rx) => (
          <line
            key={rx}
            x1={rx}
            y1={-glassH + 7}
            x2={rx * 0.8}
            y2={-4}
            stroke="#FFFFFF"
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity={0.55}
          />
        ))}

        {/* Top rim */}
        <ellipse
          cx={0}
          cy={-glassH}
          rx={topHalfW}
          ry={3.2}
          fill="#F4FAFC"
          stroke={stroke}
          strokeWidth={sw * 0.85}
        />
      </g>
    </g>
  );
};

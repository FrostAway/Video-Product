import React from 'react';

export interface DustPoofProps {
  /** Center X in SVG coordinates. */
  x?: number;
  /** Center Y in SVG coordinates. */
  y?: number;
  /** Normalized progress 0..1 (0 = appear, 0.35 = peak puff, 1 = fully dissolved). */
  progress: number;
  /** Overall scale (default 1). */
  scale?: number;
  /** Cloud fill color (default warm off-white '#F3EFE6'). */
  fill?: string;
  /** Cloud stroke color (default '#4A433D'). */
  strokeColor?: string;
}

const PUFFS = [
  { angle: 0, dist: 38, r: 22 },
  { angle: 55, dist: 44, r: 19 },
  { angle: 115, dist: 40, r: 24 },
  { angle: 175, dist: 46, r: 20 },
  { angle: 235, dist: 38, r: 23 },
  { angle: 295, dist: 42, r: 18 },
] as const;

/**
 * Cartoon dust "poof" cloud for rapid outfit swaps, exits, or comic pops.
 * Pure frame-driven component (pass `progress` in 0..1).
 */
export const DustPoof: React.FC<DustPoofProps> = ({
  x = 0,
  y = 0,
  progress,
  scale = 1,
  fill = '#F3EFE6',
  strokeColor = '#4A433D',
}) => {
  if (progress <= 0 || progress >= 1) return null;

  const p = Math.max(0, Math.min(1, progress));
  const expand = 1 - Math.pow(1 - Math.min(1, p / 0.55), 2);
  const opacity = p < 0.2 ? p / 0.2 : Math.max(0, 1 - (p - 0.2) / 0.8);
  const centerR = (26 + 22 * expand) * (1 - p * 0.25);

  return (
    <g
      data-fx="dust_poof"
      transform={`translate(${x}, ${y}) scale(${scale})`}
      opacity={opacity}
      pointerEvents="none"
    >
      <circle
        cx={0}
        cy={0}
        r={centerR}
        fill={fill}
        stroke={strokeColor}
        strokeWidth={3}
      />
      {PUFFS.map((puff, idx) => {
        const rad = (puff.angle * Math.PI) / 180;
        const d = puff.dist * expand;
        const r = puff.r * (0.65 + 0.55 * expand) * (1 - p * 0.35);
        return (
          <circle
            key={idx}
            cx={Math.cos(rad) * d}
            cy={Math.sin(rad) * d}
            r={Math.max(1, r)}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={2.6}
          />
        );
      })}
    </g>
  );
};

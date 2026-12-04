import React from 'react';

export const SUNFLOWER_SEEDS_ID = 'sunflower_seeds';
export const SEED_SHELLS_ID = 'seed_shells';

export interface SunflowerSeedsProps {
  scale?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

const PALM_SEEDS = [
  { x: -5, y: -3, rot: -20 },
  { x: 3, y: -5, rot: 14 },
  { x: 0, y: 2, rot: -6 },
  { x: 7, y: 1, rot: 32 },
  { x: -7, y: 3, rot: 22 },
];

/**
 * Small pile of sunflower seeds (#3B3B3B with #CFCFCF stripes) resting in the palm.
 * Attach via `customSlots.rightHand` or `customSlots.leftHand`.
 */
export const SunflowerSeeds: React.FC<SunflowerSeedsProps> = ({
  scale = 1,
  strokeColor = '#1E1A18',
  strokeWidth = 2.2,
}) => {
  return (
    <g data-prop={SUNFLOWER_SEEDS_ID} transform={`scale(${scale})`}>
      {PALM_SEEDS.map((s, idx) => (
        <g key={idx} transform={`translate(${s.x}, ${s.y}) rotate(${s.rot})`}>
          <ellipse
            cx={0}
            cy={0}
            rx={6}
            ry={2.8}
            fill="#3B3B3B"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
          <line
            x1={-3.6}
            y1={0}
            x2={3.6}
            y2={0}
            stroke="#CFCFCF"
            strokeWidth={1.2}
          />
        </g>
      ))}
    </g>
  );
};

export interface SeedShellsProps {
  /** World X of mouth/spit origin. */
  originX: number;
  /** World Y of mouth/spit origin. */
  originY: number;
  /** Current Remotion frame (drives deterministic falling arc). */
  frame: number;
  /** Horizontal direction shells fly (+1 screen-right, -1 screen-left). */
  direction?: 1 | -1;
  /** Number of cycling shell particles (default 5). */
  count?: number;
  scale?: number;
}

/**
 * Frame-driven sunflower-seed shell particles (#9C8F7A) falling from the mouth area.
 */
export const SeedShells: React.FC<SeedShellsProps> = ({
  originX,
  originY,
  frame,
  direction = 1,
  count = 5,
  scale = 1,
}) => {
  const cycleFrames = 26;

  return (
    <g data-prop={SEED_SHELLS_ID}>
      {Array.from({ length: count }).map((_, i) => {
        const local = ((frame + i * 7) % cycleFrames) / cycleFrames;
        const dx = direction * (14 + local * (48 + (i % 3) * 14));
        const dy = -10 * Math.sin(local * Math.PI) + local * local * 115;
        const rot = direction * (local * 260 + i * 45);
        const opacity =
          local < 0.12 ? local / 0.12 : local > 0.8 ? (1 - local) / 0.2 : 1;

        return (
          <g
            key={i}
            transform={`translate(${originX + dx * scale}, ${originY + dy * scale}) rotate(${rot}) scale(${scale})`}
            opacity={opacity}
          >
            <path
              d="M -5 0 Q 0 -3.5, 5 0 Q 0 1.5, -5 0 Z"
              fill="#9C8F7A"
              stroke="#1E1A18"
              strokeWidth={1.6}
            />
            <line x1={-3} y1={-0.6} x2={3} y2={-0.6} stroke="#CFCFCF" strokeWidth={1} />
          </g>
        );
      })}
    </g>
  );
};

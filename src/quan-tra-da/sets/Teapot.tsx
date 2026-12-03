import React from 'react';

export const TEAPOT_ID = 'teapot';

/**
 * Spout tip in Teapot local coordinates (before transform).
 * In `held` mode, origin (0, 0) is aligned to the handle grip (palm socket).
 * In `counter` mode, origin (0, 0) is bottom center of the teapot base.
 */
export const TEAPOT_SPOUT_LOCAL = {
  counter: { x: -34, y: -34 },
  held: { x: -56, y: -14 },
} as const;

export function getTeapotSpoutTip(params: {
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  flipX?: boolean;
  mode?: 'counter' | 'held';
}): { x: number; y: number } {
  const {
    x,
    y,
    scale = 1,
    rotationDeg = 0,
    flipX = false,
    mode = 'held',
  } = params;
  const local = TEAPOT_SPOUT_LOCAL[mode];
  const lx = (flipX ? -local.x : local.x) * scale;
  const ly = local.y * scale;
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: x + lx * cos - ly * sin,
    y: y + lx * sin + ly * cos,
  };
}

export interface TeapotProps {
  x?: number;
  y?: number;
  scale?: number;
  rotationDeg?: number;
  /** Flip horizontally so spout points right instead of left. */
  flipX?: boolean;
  /**
   * - `counter`: origin (0, 0) at bottom center for placing on the stall counter.
   * - `held`: origin (0, 0) at the handle grip so it attaches directly to `customSlots.leftHand`/`rightHand`.
   */
  mode?: 'counter' | 'held';
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * Small Vietnamese white ceramic teapot with a simple blue floral band & curved spout.
 */
export const Teapot: React.FC<TeapotProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotationDeg = 0,
  flipX = false,
  mode = 'counter',
  strokeColor = '#1E1A18',
  strokeWidth = 3,
}) => {
  const outlineW = strokeWidth * 2;
  // Offset so handle sits at (0, 0) in held mode, or base sits at (0, 0) in counter mode
  const innerOffset = mode === 'held' ? 'translate(-22, 20)' : 'translate(0, 0)';
  const sx = flipX ? -scale : scale;

  return (
    <g
      data-prop={TEAPOT_ID}
      transform={`translate(${x}, ${y}) rotate(${rotationDeg}) scale(${sx}, ${scale})`}
    >
      <g transform={innerOffset}>
        {/* Pass 1: Thick outer silhouette */}
        <g
          fill="none"
          stroke={strokeColor}
          strokeWidth={outlineW}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Curved spout (left) */}
          <path d="M -18 -14 C -28 -16, -32 -26, -34 -34 L -26 -35 C -24 -27, -20 -24, -15 -23 Z" />
          {/* Ear handle (right) */}
          <path d="M 18 -31 C 32 -31, 32 -10, 17 -10" />
          {/* Body */}
          <ellipse cx={0} cy={-20} rx={21} ry={19} />
          {/* Lid + knob */}
          <ellipse cx={0} cy={-38} rx={12} ry={4} />
          <circle cx={0} cy={-43} r={4} />
        </g>

        {/* Pass 2: Flat cel fills */}
        {/* Handle inner stroke */}
        <path
          d="M 18 -31 C 32 -31, 32 -10, 17 -10"
          fill="none"
          stroke="#F4F2EC"
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        {/* Spout */}
        <path
          d="M -18 -14 C -28 -16, -32 -26, -34 -34 L -26 -35 C -24 -27, -20 -24, -15 -23 Z"
          fill="#F4F2EC"
        />
        {/* Ceramic body */}
        <ellipse cx={0} cy={-20} rx={21} ry={19} fill="#F4F2EC" />
        {/* Subtle bottom cel shade */}
        <path
          d="M -19 -14 C -14 -4, 14 -4, 19 -14 C 15 -2, -15 -2, -19 -14 Z"
          fill="#DDD9CE"
        />
        {/* Simple blue floral band */}
        <path
          d="M -20 -21 Q 0 -17, 20 -21"
          fill="none"
          stroke="#2E5FA8"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        {[-10, 0, 10].map((fx) => (
          <circle key={fx} cx={fx} cy={-20} r={2.4} fill="#2E5FA8" />
        ))}
        {/* Lid & knob */}
        <ellipse
          cx={0}
          cy={-38}
          rx={12}
          ry={4}
          fill="#F4F2EC"
          stroke={strokeColor}
          strokeWidth={strokeWidth * 0.8}
        />
        <circle
          cx={0}
          cy={-43}
          r={4}
          fill="#2E5FA8"
          stroke={strokeColor}
          strokeWidth={strokeWidth * 0.75}
        />
      </g>
    </g>
  );
};

import React from 'react';
import { STALL_STYLE } from './anchors';

export const PLASTIC_STOOL_ID = 'plastic_stool';

export interface PlasticStoolProps {
  /** Center X of the stool top surface. */
  x?: number;
  /** Top surface Y of the stool seat. */
  y?: number;
  /** Red `#D63A2F`, blue `#2F6FD1`, or any custom CSS hex color. */
  color?: 'red' | 'blue' | string;
  scale?: number;
  /** Mirrors the stool horizontally when true. */
  flip?: boolean;
  /** Draws a soft cast shadow falling toward screen-right-bottom beneath the stool (default false). */
  shadow?: boolean;
}

const STOOL_PALETTES: Record<string, { main: string; shade: string }> = {
  red: { main: '#D63A2F', shade: '#A3271E' },
  blue: { main: '#2F6FD1', shade: '#1E509E' },
};

/**
 * Placeable Vietnamese low sidewalk plastic stool (ghế nhựa thấp):
 * round-cornered square seat with hand hole, slightly flared legs.
 * Origin (0, 0) is center of top seat surface.
 */
export const PlasticStool: React.FC<PlasticStoolProps> = ({
  x = 0,
  y = 0,
  color = 'red',
  scale = 1,
  flip = false,
  shadow = false,
}) => {
  const palette = STOOL_PALETTES[color] ?? { main: color, shade: '#1E1A18' };
  const stroke = STALL_STYLE.strokeColor;
  const sw = STALL_STYLE.strokeWidth;
  const outlineW = STALL_STYLE.outlineWidth;
  const sx = flip ? -scale : scale;

  return (
    <g data-prop={PLASTIC_STOOL_ID}>
      {shadow && (
        <ellipse
          cx={x + 26 * scale}
          cy={y + 76 * scale}
          rx={52 * scale}
          ry={15 * scale}
          fill="#5C2D1E"
          opacity={0.24}
          pointerEvents="none"
        />
      )}

      <g transform={`translate(${x}, ${y}) scale(${sx}, ${scale})`}>
        {/* Pass 1: Thick outer silhouette */}
        <g
          fill="none"
          stroke={stroke}
          strokeWidth={outlineW}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M -34 10 L -44 76 L -28 76 L -22 25 L 22 25 L 28 76 L 44 76 L 34 10 Z" />
          <rect x={-42} y={-4} width={84} height={19} rx={8} />
        </g>

        {/* Pass 2: Flat cel fills */}
        <path
          d="M -23 14 L -30 68 L -18 68 L -14 23 L 14 23 L 18 68 L 30 68 L 23 14 Z"
          fill={palette.shade}
          stroke={stroke}
          strokeWidth={sw * 0.75}
          strokeLinejoin="round"
        />
        <path
          d="M -34 10 L -44 76 L -28 76 L -22 25 L 22 25 L 28 76 L 44 76 L 34 10 Z"
          fill={palette.main}
        />
        <rect x={-42} y={-4} width={84} height={19} rx={8} fill={palette.main} />
        <line
          x1={-34}
          y1={12}
          x2={34}
          y2={12}
          stroke={palette.shade}
          strokeWidth={sw * 0.7}
          strokeLinecap="round"
        />
        <ellipse
          cx={0}
          cy={2.5}
          rx={9}
          ry={3.2}
          fill={palette.shade}
          stroke={stroke}
          strokeWidth={sw * 0.65}
        />
      </g>
    </g>
  );
};

export interface StackedStoolsProps {
  x: number;
  y: number;
  colors?: readonly ('red' | 'blue')[];
  scale?: number;
}

/**
 * Stack of packed-up plastic stools beside the counter (used in `lighting="night"`).
 */
export const StackedStools: React.FC<StackedStoolsProps> = ({
  x,
  y,
  colors = ['blue', 'red', 'blue'],
  scale = 0.95,
}) => {
  return (
    <g
      data-prop="stacked_stools"
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {colors.map((c, idx) => (
        <PlasticStool key={idx} x={0} y={-idx * 20} color={c} />
      ))}
    </g>
  );
};

import React from 'react';
import { STALL_STYLE } from './anchors';

export const SEED_PLATE_ID = 'seed_plate';

export interface SeedPlateProps {
  x?: number;
  y?: number;
  scale?: number;
}

const SEEDS = [
  { cx: -14, cy: -10, r: -18 },
  { cx: -6, cy: -14, r: 12 },
  { cx: 4, cy: -15, r: -8 },
  { cx: 13, cy: -11, r: 22 },
  { cx: -9, cy: -8, r: 28 },
  { cx: 0, cy: -11, r: -24 },
  { cx: 9, cy: -8, r: 6 },
  { cx: -2, cy: -16, r: 15 },
];

const SCATTERED_SHELLS = [
  { x: -42, y: -1, rot: -25 },
  { x: 40, y: 1, rot: 18 },
  { x: 49, y: -3, rot: -40 },
  { x: -34, y: 3, rot: 35 },
];

/**
 * Small plate with a pile of sunflower seeds & scattered shells.
 * Origin (0, 0) rests flat on `LowTable`.
 */
export const SeedPlate: React.FC<SeedPlateProps> = ({
  x = 0,
  y = 0,
  scale = 1,
}) => {
  const stroke = STALL_STYLE.strokeColor;

  return (
    <g
      data-prop={SEED_PLATE_ID}
      transform={`translate(${x}, ${y}) scale(${scale})`}
    >
      {SCATTERED_SHELLS.map((s, idx) => (
        <g key={idx} transform={`translate(${s.x}, ${s.y}) rotate(${s.rot})`}>
          <ellipse
            cx={0}
            cy={0}
            rx={5.5}
            ry={2.4}
            fill="#47443F"
            stroke={stroke}
            strokeWidth={1.8}
          />
          <line x1={-3} y1={0} x2={3} y2={0} stroke="#D9D4C7" strokeWidth={1.1} />
        </g>
      ))}

      <ellipse
        cx={0}
        cy={-5}
        rx={34}
        ry={10}
        fill="none"
        stroke={stroke}
        strokeWidth={6}
      />
      <ellipse cx={0} cy={-5} rx={34} ry={10} fill="#EAE6DC" />
      <ellipse
        cx={0}
        cy={-6}
        rx={25}
        ry={6.5}
        fill="#DCD6C8"
        stroke={stroke}
        strokeWidth={1.5}
      />
      <ellipse cx={0} cy={-9} rx={21} ry={8} fill="#363430" />

      {SEEDS.map((seed, idx) => (
        <g
          key={idx}
          transform={`translate(${seed.cx}, ${seed.cy}) rotate(${seed.r})`}
        >
          <ellipse
            cx={0}
            cy={0}
            rx={6}
            ry={2.7}
            fill="#46433E"
            stroke={stroke}
            strokeWidth={1.6}
          />
          <line
            x1={-3.5}
            y1={0}
            x2={3.5}
            y2={0}
            stroke="#E5DFD2"
            strokeWidth={1.1}
          />
        </g>
      ))}
    </g>
  );
};

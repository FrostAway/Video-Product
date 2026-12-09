import React from 'react';

export interface IceCubesProps {
  x: number;
  y: number;
  scale?: number;
  /** Hand tremble bounce offset in px (0..2px in S27). */
  bouncePx?: number;
}

/**
 * 3 ice cubes (#EAF6FB) inside Phong's tea glass that bounce 2 px with hand tremble in S27.
 */
export const IceCubes: React.FC<IceCubesProps> = ({
  x,
  y,
  scale = 1,
  bouncePx = 0,
}) => (
  <g
    data-prop="ep07-ice-cubes"
    transform={`translate(${x}, ${y + bouncePx}) scale(${scale})`}
  >
    <rect x={-9} y={-34} width={8} height={8} rx={1.5} fill="#EAF6FB" stroke="#7AA5BA" strokeWidth={1.2} transform="rotate(-12 -5 -30)" />
    <rect x={1} y={-36} width={8} height={8} rx={1.5} fill="#EAF6FB" stroke="#7AA5BA" strokeWidth={1.2} transform="rotate(14 5 -32)" />
    <rect x={-4} y={-27} width={8} height={8} rx={1.5} fill="#EAF6FB" stroke="#7AA5BA" strokeWidth={1.2} transform="rotate(4 0 -23)" />
  </g>
);

export interface SeedDropProps {
  /** Progress 0..1 over 0.3s in S02. */
  progress01: number;
  startX: number;
  startY: number;
  tableY: number;
}

/**
 * Single sunflower seed falling from Hùng's mouth to the table in 0.3s and bouncing once (S02).
 */
export const SeedDrop: React.FC<SeedDropProps> = ({
  progress01,
  startX,
  startY,
  tableY,
}) => {
  const p = Math.max(0, Math.min(1, progress01));
  // 0..0.7: fall to table; 0.7..1.0: single bounce up ~10px and settle
  const fallP = Math.min(1, p / 0.7);
  const bounceP = p > 0.7 ? (p - 0.7) / 0.3 : 0;
  const y =
    p <= 0.7
      ? startY + (tableY - startY) * (fallP * fallP)
      : tableY - Math.sin(bounceP * Math.PI) * 10;
  const x = startX + p * 18;
  const rot = p * 220;

  return (
    <g
      data-prop="ep07-seed-drop"
      transform={`translate(${x}, ${y}) rotate(${rot})`}
    >
      <ellipse cx={0} cy={0} rx={4.5} ry={2.4} fill="#2A2624" stroke="#1E1A18" strokeWidth={1} />
      <line x1={-3} y1={0} x2={3} y2={0} stroke="#D9D2C5" strokeWidth={0.9} />
    </g>
  );
};

export interface ShoeSparklesProps {
  x: number;
  y: number;
  timeSec: number;
}

/**
 * 2 small sparkle glints on Phong's shoe toes during S03 only.
 */
export const ShoeSparkles: React.FC<ShoeSparklesProps> = ({ x, y, timeSec }) => {
  const pulse = 0.65 + 0.35 * Math.sin(timeSec * 14);
  const star = (cx: number, cy: number, s: number) => (
    <path
      d={`M ${cx} ${cy - s} L ${cx + s * 0.28} ${cy - s * 0.28} L ${cx + s} ${cy} L ${cx + s * 0.28} ${cy + s * 0.28} L ${cx} ${cy + s} L ${cx - s * 0.28} ${cy + s * 0.28} L ${cx - s} ${cy} L ${cx - s * 0.28} ${cy - s * 0.28} Z`}
      fill="#FFFFFF"
      stroke="#19D3C5"
      strokeWidth={1}
      opacity={pulse}
    />
  );

  return (
    <g data-prop="ep07-shoe-sparkles">
      {star(x - 16, y - 6, 8)}
      {star(x + 22, y - 2, 7)}
    </g>
  );
};

import React from 'react';

export interface DieuCayProps {
  x?: number;
  y?: number;
  scale?: number;
  length?: number;
  leanDeg?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * Ông Sáu's standing điếu cày (bamboo water pipe, not held, no smoke/fire):
 * bamboo tube #C2A15F, nodes #8C6B3C, two brass bands #B8862F, small bowl stem #5A4632 near bottom.
 * Origin `(x, y)` sits at the bottom contact point on the pavement; leans ~10° by default.
 */
export const DieuCay: React.FC<DieuCayProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  length = 240,
  leanDeg = -10,
  strokeColor = '#1E1A18',
  strokeWidth = 2.8,
}) => {
  const outlineW = strokeWidth * 2;
  const w = 18;
  const hw = w * 0.5;
  const nodes = [0.25, 0.52, 0.78].map((r) => -Math.round(length * r));
  return (
    <g
      data-prop="dieu_cay"
      transform={`translate(${x}, ${y}) rotate(${leanDeg}) scale(${scale})`}
    >
      {/* Small bowl stem near bottom */}
      <path
        d={`M ${hw - 1} -38 L ${hw + 14} -50`}
        fill="none"
        stroke={strokeColor}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <path
        d={`M ${hw - 1} -38 L ${hw + 14} -50`}
        fill="none"
        stroke="#5A4632"
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      <circle
        cx={hw + 15}
        cy={-52}
        r={5}
        fill="#5A4632"
        stroke={strokeColor}
        strokeWidth={2}
      />

      {/* Pass 1: Bamboo tube outer silhouette */}
      <rect
        x={-hw}
        y={-length}
        width={w}
        height={length}
        rx={4}
        fill="none"
        stroke={strokeColor}
        strokeWidth={outlineW}
      />
      {/* Pass 2: Bamboo fill */}
      <rect x={-hw} y={-length} width={w} height={length} rx={4} fill="#C2A15F" />

      {/* Bamboo nodes */}
      {nodes.map((ny) => (
        <line
          key={ny}
          x1={-hw}
          y1={ny}
          x2={hw}
          y2={ny}
          stroke="#8C6B3C"
          strokeWidth={2.8}
        />
      ))}

      {/* Two brass bands */}
      <rect
        x={-hw - 1}
        y={-length + 12}
        width={w + 2}
        height={10}
        rx={1.5}
        fill="#B8862F"
        stroke={strokeColor}
        strokeWidth={1.6}
      />
      <rect
        x={-hw - 1}
        y={-22}
        width={w + 2}
        height={10}
        rx={1.5}
        fill="#B8862F"
        stroke={strokeColor}
        strokeWidth={1.6}
      />
    </g>
  );
};

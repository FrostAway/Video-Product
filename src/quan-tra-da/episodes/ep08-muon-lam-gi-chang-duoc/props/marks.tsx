import React from 'react';
import { KHAI_FONT } from './fonts';
import { clamp01 } from './util';

export const RED_MARKER = '#E53935';

/** Khải's handwriting: slightly slanted, uneven stroke width (a second, offset pass thickens one side). */
export const KhaiText: React.FC<{
  x: number;
  y: number;
  size: number;
  width: number;
  fill: string;
  outline?: { color: string; width: number };
  children: string;
}> = ({ x, y, size, width, fill, outline, children }) => {
  const common = {
    fontFamily: KHAI_FONT,
    fontWeight: 700,
    fontSize: size,
    textLength: width,
    lengthAdjust: 'spacingAndGlyphs' as const,
  };
  return (
    <g transform={`translate(${x}, ${y}) skewX(-9)`}>
      {outline && (
        <text {...common} fill={outline.color} stroke={outline.color} strokeWidth={outline.width * 2} strokeLinejoin="round">
          {children}
        </text>
      )}
      <text {...common} fill={fill}>
        {children}
      </text>
      <text {...common} x={size * 0.025} y={size * 0.012} fill={fill}>
        {children}
      </text>
    </g>
  );
};

/** Red marker circle that draws itself around a word; the two ends do not quite close. */
export const MarkerCircle: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  progress: number;
  strokeWidth?: number;
}> = ({ cx, cy, rx, ry, progress, strokeWidth = 6 }) => {
  const p = clamp01(progress);
  if (p <= 0) return null;
  const d =
    `M ${cx - rx * 0.55} ${cy - ry * 0.85} ` +
    `C ${cx - rx * 1.35} ${cy - ry * 0.3}, ${cx - rx * 1.05} ${cy + ry * 1.1}, ${cx} ${cy + ry} ` +
    `C ${cx + rx * 1.15} ${cy + ry * 0.95}, ${cx + rx * 1.25} ${cy - ry * 0.75}, ${cx + rx * 0.15} ${cy - ry * 1.05} ` +
    `C ${cx - rx * 0.2} ${cy - ry * 1.12}, ${cx - rx * 0.4} ${cy - ry * 1.15}, ${cx - rx * 0.75} ${cy - ry * 1.2}`;
  return (
    <path
      d={d}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      fill="none"
      stroke={RED_MARKER}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  );
};

/** Yellow highlighter sweeping left → right. */
export const Highlight: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  progress: number;
}> = ({ x, y, width, height, progress }) =>
  progress > 0 ? (
    <rect x={x} y={y} width={width * clamp01(progress)} height={height} rx={1} fill="#FFE45C" opacity={0.6} />
  ) : null;

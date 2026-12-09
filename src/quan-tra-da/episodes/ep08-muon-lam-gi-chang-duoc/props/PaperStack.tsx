import React from 'react';
import { PRINT_FONT } from './fonts';
import { Highlight, RED_MARKER } from './marks';
import { frac } from './util';

const INK = '#1E1A18';

export type PaperStackState = 'on_lap' | 'held_up' | 'flipping';

/** One marked-up page in a `w` x `h` box centred on (0, 0): grey fake text + 3 red marker marks. */
const PageArt: React.FC<{ w: number; h: number; markWidth: number; seed: number }> = ({
  w,
  h,
  markWidth,
  seed,
}) => {
  const rows = Math.max(4, Math.round(h / 9));
  const rowY = (i: number) => -h * 0.38 + (i * h * 0.76) / (rows - 1);
  const s = seed % 2 === 0 ? 1 : -1;
  return (
    <g>
      {Array.from({ length: rows }, (_, i) => (
        <path
          key={i}
          d={`M ${-w * 0.38} ${rowY(i)} H ${w * (0.38 - ((i * 7 + seed) % 3) * 0.09)}`}
          stroke="#B0B0B0"
          strokeWidth={Math.max(1, h * 0.025)}
        />
      ))}
      <g fill="none" stroke={RED_MARKER} strokeWidth={markWidth} strokeLinecap="round">
        {/* slash */}
        <path d={`M ${-w * 0.32} ${h * 0.1 * s} Q ${-w * 0.2} ${-h * 0.14}, ${-w * 0.06} ${-h * 0.3}`} />
        {/* open circle */}
        <path
          d={`M ${w * 0.14} ${-h * 0.22} C ${-w * 0.02} ${-h * 0.14}, ${w * 0.06} ${h * 0.05}, ${w * 0.22} ${h * 0.02} C ${w * 0.38} ${-h * 0.04}, ${w * 0.32} ${-h * 0.24}, ${w * 0.18} ${-h * 0.24}`}
        />
        {/* wobbly underline */}
        <path d={`M ${-w * 0.34} ${h * 0.27} q ${w * 0.17} ${h * 0.06}, ${w * 0.34} 0 t ${w * 0.32} ${h * 0.02}`} />
      </g>
    </g>
  );
};

/** Pages arcing over from `origin` at 6 pages per second (two pages in flight). */
export const FlippingPages: React.FC<{
  origin: { x: number; y: number };
  width: number;
  height: number;
  timeSec: number;
}> = ({ origin, width, height, timeSec }) => (
  <g transform={`translate(${origin.x}, ${origin.y})`}>
    {[0, 1].map((i) => {
      const p = frac(timeSec * 3 + i * 0.5);
      return (
        <g key={i} transform={`rotate(${-p * 150}) translate(${-width * 0.5}, 0)`}>
          <path
            d={`M ${-width * 0.5} ${-height * 0.14} Q 0 ${-height * (0.14 + 0.3 * Math.sin(p * Math.PI))}, ${width * 0.5} 0 L ${width * 0.46} ${height * 0.22} Q 0 ${height * 0.05}, ${-width * 0.5} ${height * 0.18} Z`}
            fill="#FAFAFA"
            stroke={INK}
            strokeWidth={1.4}
          />
          <path d={`M ${-width * 0.3} ${-height * 0.04} L ${width * 0.2} ${height * 0.04}`} stroke="#B0B0B0" strokeWidth={1.6} />
          <path d={`M ${-width * 0.2} ${height * 0.1} l ${width * 0.18} ${-height * 0.1}`} stroke={RED_MARKER} strokeWidth={3} />
        </g>
      );
    })}
  </g>
);

/**
 * Judgment print-out centred on (x, y).
 * - `on_lap` / `flipping`: lying flat (foreshortened top page) with `thickness` px of sheet edges below it.
 * - `held_up`: the top page stands upright facing the camera, edges offset behind it.
 */
export const PaperStack: React.FC<{
  x: number;
  y: number;
  width: number;
  thickness: number;
  state?: PaperStackState;
  timeSec?: number;
  /** World point of the flipping fingers (kit `flipPageCorner`); defaults to the right edge. */
  flipOrigin?: { x: number; y: number };
  seed?: number;
}> = ({ x, y, width, thickness, state = 'on_lap', timeSec = 0, flipOrigin, seed = 0 }) => {
  const upright = state === 'held_up';
  const pageH = upright ? width * 1.35 : width * 0.46;
  const sheets = 4;
  const top = upright ? -pageH / 2 : -(pageH + thickness) / 2;
  const pageCy = top + pageH / 2;
  const step = upright ? Math.min(3, thickness / sheets) : thickness / sheets;
  return (
    <g transform={`translate(${x}, ${y})`} data-prop="ep08-paper-stack">
      {Array.from({ length: sheets }, (_, i) => sheets - i).map((k) => (
        <rect
          key={k}
          x={-width / 2 + (k % 2 === 0 ? 2.5 : -1.5) + (upright ? k * 1.2 : 0)}
          y={top + k * step}
          width={width}
          height={pageH}
          rx={2}
          fill={k % 2 === 0 ? '#E9E9E9' : '#FAFAFA'}
          stroke={INK}
          strokeWidth={1.6}
        />
      ))}
      <rect x={-width / 2} y={top} width={width} height={pageH} rx={2} fill="#FAFAFA" stroke={INK} strokeWidth={2} />
      <g transform={`translate(0, ${pageCy})`}>
        <PageArt w={width} h={pageH} markWidth={upright ? 6 : 4} seed={seed} />
      </g>
      {state === 'flipping' && (
        <FlippingPages
          origin={flipOrigin ? { x: flipOrigin.x - x, y: flipOrigin.y - y } : { x: width / 2, y: pageCy }}
          width={width}
          height={pageH}
          timeSec={timeSec}
        />
      )}
    </g>
  );
};

/** The one blank page; the gripped edge is on y = 0 and the sheet extends upward (kit `overhead_item`). */
export const BlankPage: React.FC<{ width?: number; height?: number }> = ({ width = 96, height = 120 }) => (
  <g data-prop="ep08-blank-page">
    <rect
      x={-width / 2 - 3}
      y={-height - 3}
      width={width + 6}
      height={height + 6}
      rx={4}
      fill="none"
      stroke="#FFF6DC"
      strokeWidth={5}
    />
    <rect x={-width / 2} y={-height} width={width} height={height} rx={2} fill="#FFFFFF" />
  </g>
);

/** Red-marked page with the highlighted (fictional) line; centred on (x, y). */
export const HighlightPage: React.FC<{ x: number; y: number; width?: number; highlight: number }> = ({
  x,
  y,
  width = 104,
  highlight,
}) => {
  const h = width * 1.35;
  const lineW = width * 0.88;
  return (
    <g transform={`translate(${x}, ${y})`} data-prop="ep08-highlight-page">
      <rect x={-width / 2 + 3} y={-h / 2 + 3} width={width} height={h} rx={2} fill="#E9E9E9" stroke={INK} strokeWidth={1.6} />
      <rect x={-width / 2} y={-h / 2} width={width} height={h} rx={2} fill="#FAFAFA" stroke={INK} strokeWidth={2} />
      <g stroke="#B0B0B0" strokeWidth={2.4}>
        {[-0.4, -0.31, -0.22, 0.2, 0.3, 0.4].map((f, i) => (
          <path key={f} d={`M ${-width * 0.4} ${h * f} H ${width * (i % 2 === 0 ? 0.4 : 0.26)}`} />
        ))}
      </g>
      <g fill="none" stroke={RED_MARKER} strokeWidth={4} strokeLinecap="round">
        <path d={`M ${-width * 0.38} ${-h * 0.18} l ${width * 0.18} ${-h * 0.18}`} />
        <path
          d={`M ${width * 0.14} ${-h * 0.34} c ${-width * 0.16} ${h * 0.06}, ${-width * 0.02} ${h * 0.17}, ${width * 0.16} ${h * 0.12} c ${width * 0.12} ${-h * 0.04}, ${width * 0.06} ${-h * 0.14}, ${-width * 0.1} ${-h * 0.14}`}
        />
        <path d={`M ${-width * 0.36} ${h * 0.12} q ${width * 0.2} ${h * 0.03}, ${width * 0.4} 0 t ${width * 0.3} 0`} />
      </g>
      <Highlight x={-lineW / 2} y={-h * 0.045} width={lineW} height={h * 0.09} progress={highlight} />
      <text
        x={0}
        y={h * 0.018}
        textAnchor="middle"
        fontFamily={PRINT_FONT}
        fontWeight={700}
        fontSize={width * 0.075}
        textLength={lineW - 4}
        lengthAdjust="spacingAndGlyphs"
        fill="#4A4A4A"
      >
        …muốn làm gì chẳng được…
      </text>
    </g>
  );
};

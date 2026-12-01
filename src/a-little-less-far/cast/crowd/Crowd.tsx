/**
 * Flat silhouette crowds (never kit characters — performance rule). Used in TorontoSubway and NoiBaiArrivals.
 *
 * - 3 depth rows (0 = back/far … 2 = front/near), 12 body templates.
 * - Seeded heights and colours taken from the set palette and clamped to 40–60 % saturation;
 *   far rows are lighter / hazier.
 * - Walk bob or idle sway, optional umbrellas and backpacks, occasional head turns.
 * - jostle(frame, seed): shared train-sway impulse curve (also drives Mai's bodyLean in the train).
 * Outlines use a dark shade of each figure's fill (never pure black).
 */
import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { rand, randInt, randRange, smoothNoise } from '../../craft/random';

export interface CrowdProps {
  seed: string;
  /** Set palette (any hex colours); figures are desaturated to 40–60 %. */
  palette: readonly string[];
  /** Left / right x bounds and the floor line for the front row. */
  x0: number;
  x1: number;
  floorY: number;
  /** Figures per row, back → front. */
  counts?: [number, number, number];
  /** Height of a front-row adult in px. */
  height?: number;
  mode?: 'idle' | 'walk' | 'train';
  /** Walk speed in px/frame (front row); rows behind move slower. Sign = direction (+ = frame-right). */
  walkSpeed?: number;
  umbrellas?: number;
  backpacks?: number;
  /** Which rows to draw (lets a character be placed between rows). Default all. */
  rows?: readonly (0 | 1 | 2)[];
}

// --- colour helpers ---------------------------------------------------------------------------
const hexToHsl = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s, l };
};
const hsl = (h: number, s: number, l: number) => `hsl(${h.toFixed(0)}, ${(s * 100).toFixed(0)}%, ${(l * 100).toFixed(0)}%)`;

/** Shared train sway: smooth rocking plus occasional sharp impulses (−1..1). */
export const jostle = (frame: number, seed: string, fps = 30): number => {
  const t = frame / fps;
  const rock = smoothNoise(t / 1.7, seed, 'rock') * 0.45;
  // impulse every 2.5–5 s, decaying over ~0.8 s
  let impulse = 0;
  let at = randRange(0.5, 2, seed, 'imp0');
  let i = 0;
  while (at <= t) {
    const age = t - at;
    if (age < 1.2) impulse += (rand(seed, 'imp-dir', i) < 0.5 ? -1 : 1) * Math.exp(-age * 4) * Math.sin(age * 9) * 0.9;
    i++;
    at += randRange(2.5, 5, seed, 'imp', i);
  }
  return Math.max(-1, Math.min(1, rock + impulse));
};

// --- body templates ---------------------------------------------------------------------------
interface Tpl {
  shoulders: number; // fraction of height
  hips: number;
  head: number;
  coatLen: number; // 0 = jacket … 1 = long coat
  hat: 'none' | 'beanie' | 'cap' | 'bun' | 'hood';
}
const TEMPLATES: readonly Tpl[] = [
  { shoulders: 0.27, hips: 0.2, head: 0.13, coatLen: 0.2, hat: 'none' },
  { shoulders: 0.25, hips: 0.22, head: 0.12, coatLen: 0.8, hat: 'bun' },
  { shoulders: 0.3, hips: 0.22, head: 0.13, coatLen: 0.4, hat: 'beanie' },
  { shoulders: 0.26, hips: 0.21, head: 0.125, coatLen: 1, hat: 'none' },
  { shoulders: 0.29, hips: 0.23, head: 0.13, coatLen: 0.1, hat: 'cap' },
  { shoulders: 0.24, hips: 0.2, head: 0.12, coatLen: 0.6, hat: 'hood' },
  { shoulders: 0.31, hips: 0.24, head: 0.135, coatLen: 0.5, hat: 'none' },
  { shoulders: 0.25, hips: 0.23, head: 0.12, coatLen: 0.9, hat: 'beanie' },
  { shoulders: 0.28, hips: 0.21, head: 0.13, coatLen: 0.3, hat: 'none' },
  { shoulders: 0.23, hips: 0.21, head: 0.12, coatLen: 0.7, hat: 'bun' },
  { shoulders: 0.3, hips: 0.25, head: 0.14, coatLen: 0.55, hat: 'cap' },
  { shoulders: 0.26, hips: 0.22, head: 0.125, coatLen: 0.15, hat: 'hood' },
];

interface Figure {
  key: string;
  row: 0 | 1 | 2;
  baseX: number;
  h: number;
  tpl: Tpl;
  fill: string;
  edge: string;
  skin: string;
  umbrella: boolean;
  umbrellaColor: string;
  backpack: boolean;
  phase: number;
  facing: -1 | 1;
}

const ROW_SCALE = [0.72, 0.85, 1] as const;
const ROW_Y = [-0.16, -0.08, 0] as const; // floor offsets as a fraction of front height
const ROW_HAZE = [0.18, 0.08, 0] as const;

export const Crowd: React.FC<CrowdProps> = ({
  seed,
  palette,
  x0,
  x1,
  floorY,
  counts = [6, 5, 4],
  height = 300,
  mode = 'idle',
  walkSpeed = 0,
  umbrellas = 0,
  backpacks = 0.25,
  rows = [0, 1, 2],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const figures = useMemo<Figure[]>(() => {
    const out: Figure[] = [];
    ([0, 1, 2] as const).forEach((row) => {
      const n = counts[row];
      for (let i = 0; i < n; i++) {
        const base = hexToHsl(palette[randInt(0, palette.length - 1, seed, row, i, 'pal')]);
        const s = Math.max(0.4, Math.min(0.6, base.s));
        const l = Math.max(0.22, Math.min(0.62, base.l + randRange(-0.08, 0.08, seed, row, i, 'l'))) + ROW_HAZE[row];
        out.push({
          key: `${row}-${i}`,
          row,
          baseX: x0 + ((x1 - x0) * (i + randRange(0.1, 0.9, seed, row, i, 'x'))) / n,
          h: height * ROW_SCALE[row] * randRange(0.86, 1.08, seed, row, i, 'h'),
          tpl: TEMPLATES[randInt(0, TEMPLATES.length - 1, seed, row, i, 'tpl')],
          fill: hsl(base.h, s, Math.min(0.85, l)),
          edge: hsl(base.h, s, Math.max(0.1, l - 0.28)),
          skin: hsl(25, 0.4, 0.55 + ROW_HAZE[row] + randRange(-0.12, 0.12, seed, row, i, 'skin')),
          umbrella: rand(seed, row, i, 'umb') < umbrellas,
          umbrellaColor: hsl(base.h + 40, 0.5, Math.min(0.8, l + 0.1)),
          backpack: rand(seed, row, i, 'bp') < backpacks,
          phase: rand(seed, row, i, 'ph'),
          facing: rand(seed, row, i, 'face') < 0.5 ? -1 : 1,
        });
      }
    });
    return out;
  }, [seed, palette, x0, x1, counts, height, umbrellas, backpacks]);

  const span = x1 - x0;
  const t = frame / fps;
  const sway = mode === 'train' ? jostle(frame, seed, fps) : 0;

  return (
    <g data-part="crowd">
      {figures
        .filter((f) => rows.includes(f.row))
        .sort((a, b) => a.row - b.row)
        .map((f) => {
          const rowK = ROW_SCALE[f.row];
          const walking = mode === 'walk';
          let x = f.baseX;
          if (walking && walkSpeed !== 0) {
            const moved = frame * walkSpeed * rowK * (0.85 + f.phase * 0.3);
            x = x0 + ((((f.baseX - x0 + moved) % span) + span) % span);
          }
          const step = walking ? Math.abs(Math.sin((t * 2 + f.phase) * Math.PI)) : 0;
          const bob = walking ? -step * f.h * 0.018 : Math.sin((t * 0.25 + f.phase) * Math.PI * 2) * f.h * 0.004;
          const lean = mode === 'train' ? sway * (4 + f.phase * 3) : walking ? 2 * Math.sign(walkSpeed) : Math.sin((t / 7 + f.phase) * Math.PI * 2) * 1.2;
          const headTurn = smoothNoise(t / 3.3, seed, f.key, 'head') > 0.55 ? f.h * 0.012 * f.facing : 0;
          const y = floorY + ROW_Y[f.row] * height;
          const h = f.h;
          const sh = h * f.tpl.shoulders;
          const hp = h * f.tpl.hips;
          const hr = h * f.tpl.head * 0.5; // template value is head HEIGHT as a fraction of body height
          const neckY = -h + hr * 2.15;
          const hemY = -h * (0.42 - 0.3 * f.tpl.coatLen);
          const legSwing = walking ? Math.sin((t * 2 + f.phase) * Math.PI * 2) * h * 0.05 : 0;
          const sw = Math.max(1.5, h * 0.008);
          return (
            <g key={f.key} transform={`translate(${x}, ${y + bob}) rotate(${lean}, 0, 0)`}>
              {/* legs */}
              <path d={`M ${-hp * 0.3} ${hemY} L ${-hp * 0.32 + legSwing} 0 M ${hp * 0.3} ${hemY} L ${hp * 0.32 - legSwing} 0`} stroke={f.edge} strokeWidth={h * 0.07} strokeLinecap="round" />
              {/* backpack */}
              {f.backpack && <rect x={-f.facing * sh * 0.7 - sh * 0.3} y={neckY + h * 0.05} width={sh * 0.6} height={h * 0.26} rx={h * 0.03} fill={f.edge} />}
              {/* body / coat */}
              <path
                d={`M ${-sh * 0.5} ${neckY + h * 0.02} Q 0 ${neckY - h * 0.02}, ${sh * 0.5} ${neckY + h * 0.02} L ${hp * 0.55} ${hemY} L ${-hp * 0.55} ${hemY} Z`}
                fill={f.fill}
                stroke={f.edge}
                strokeWidth={sw}
                strokeLinejoin="round"
              />
              {/* arms (behind the coat edge, swinging when walking) */}
              <path
                d={`M ${-sh * 0.46} ${neckY + h * 0.04} L ${-sh * 0.55 - legSwing * 0.4} ${neckY + h * 0.36} M ${sh * 0.46} ${neckY + h * 0.04} L ${sh * 0.55 + legSwing * 0.4} ${neckY + h * 0.36}`}
                stroke={f.edge}
                strokeWidth={h * 0.055}
                strokeLinecap="round"
              />
              {/* head */}
              <g transform={`translate(${headTurn}, 0)`}>
                <circle cx={0} cy={-h + hr} r={hr} fill={f.skin} stroke={f.edge} strokeWidth={sw} />
                {f.tpl.hat === 'beanie' && <path d={`M ${-hr} ${-h + hr * 0.9} A ${hr} ${hr} 0 0 1 ${hr} ${-h + hr * 0.9} Z`} fill={f.edge} />}
                {f.tpl.hat === 'cap' && <path d={`M ${-hr} ${-h + hr * 0.8} A ${hr} ${hr} 0 0 1 ${hr} ${-h + hr * 0.8} L ${hr * 1.5 * f.facing} ${-h + hr * 0.85} Z`} fill={f.edge} />}
                {f.tpl.hat === 'bun' && <circle cx={0} cy={-h - hr * 0.1} r={hr * 0.45} fill={f.edge} />}
                {f.tpl.hat === 'hood' && <path d={`M ${-hr * 1.15} ${-h + hr * 1.6} A ${hr * 1.15} ${hr * 1.2} 0 0 1 ${hr * 1.15} ${-h + hr * 1.6}`} fill="none" stroke={f.fill} strokeWidth={hr * 0.45} />}
              </g>
              {/* umbrella */}
              {f.umbrella && (
                <g transform={`translate(${sh * 0.4 * f.facing}, ${neckY + h * 0.1})`}>
                  <line x1={0} y1={0} x2={0} y2={-h * 0.42} stroke={f.edge} strokeWidth={sw} />
                  <path d={`M ${-h * 0.32} ${-h * 0.4} Q 0 ${-h * 0.66}, ${h * 0.32} ${-h * 0.4} Z`} fill={f.umbrellaColor} stroke={f.edge} strokeWidth={sw} />
                </g>
              )}
            </g>
          );
        })}
    </g>
  );
};

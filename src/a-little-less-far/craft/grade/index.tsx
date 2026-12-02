/**
 * craft/grade — per-mood colour grade, separately for the frame-left (Huy) and frame-right (Mai) halves.
 * - Shadow tint: multiply layer. Highlight tint: screen layer. Both are clipped to the half they grade.
 * - Saturation: <MoodSaturation> wraps the stage of ONE half in a feColorMatrix (cost measured in the
 *   CraftShowcase report). If a shot cannot afford it, bake the mood instead: sets take a `mood` prop and
 *   use desaturateHex(), and characters use gradeAppearance() so they never pop out of the scene.
 * - The Seam always renders ABOVE the grade layers (SplitStage does this).
 */
import React from 'react';
import type { CharacterAppearance } from '@pinla/character-kit/types';
import type { Rect } from '../../core/cameraContext';

export type Mood = 'warm' | 'crack' | 'bottom' | 'reunion';
export type GradeSide = 'left' | 'right' | 'full';

interface GradeSpec {
  shadow: string;
  shadowOpacity: number;
  highlight: string;
  highlightOpacity: number;
  saturation: number;
}

const BASE: Record<Mood, GradeSpec> = {
  warm: { shadow: '#3B2A40', shadowOpacity: 0.16, highlight: '#FFE2B0', highlightOpacity: 0.1, saturation: 1 },
  crack: { shadow: '#2F3540', shadowOpacity: 0.22, highlight: '#CFD6DE', highlightOpacity: 0.06, saturation: 0.6 },
  bottom: { shadow: '#1E2433', shadowOpacity: 0.28, highlight: '#8FA3C2', highlightOpacity: 0.05, saturation: 0.72 },
  // Phase 4A-2: no global orange wash — reunion warmth comes from motivated light (fairy lights)
  reunion: { shadow: '#3A2A3A', shadowOpacity: 0.1, highlight: '#FFD9A8', highlightOpacity: 0.05, saturation: 1.05 },
};

/** Golden rule: Huy's half leans cool, Mai's half leans warm (until the reunion, where both are warm). */
export const gradeSpec = (mood: Mood, side: GradeSide): GradeSpec => {
  const b = BASE[mood];
  if (mood === 'reunion' || side === 'full') return b;
  return side === 'left'
    ? { ...b, shadow: '#1E2A4A', highlight: mood === 'warm' ? '#D6E4FF' : b.highlight }
    : { ...b, shadow: '#4A2A2A', highlight: mood === 'warm' ? '#FFE0B8' : b.highlight };
};

/** Shadow (multiply) + highlight (screen) layers for one half. Put it above the half's stage, below the seam. */
export const ColorGrade: React.FC<{ id: string; mood: Mood; side: GradeSide; clipPath?: string; rect?: Rect }> = ({ id, mood, side, clipPath, rect = { x: 0, y: 0, w: 1920, h: 1080 } }) => {
  const g = gradeSpec(mood, side);
  const hid = `allf-grade-hi-${id}`;
  return (
    <g data-part={`grade-${mood}-${side}`} clipPath={clipPath} pointerEvents="none">
      <defs>
        <linearGradient id={hid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={g.highlight} stopOpacity={g.highlightOpacity * 1.6} />
          <stop offset="1" stopColor={g.highlight} stopOpacity={g.highlightOpacity * 0.2} />
        </linearGradient>
      </defs>
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill={g.shadow} opacity={g.shadowOpacity} style={{ mixBlendMode: 'multiply' }} />
      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill={`url(#${hid})`} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
};

/** Saturation for one half's stage via feColorMatrix (skip when saturation ≈ 1). */
export const MoodSaturation: React.FC<{ id: string; mood: Mood; rect?: Rect; children: React.ReactNode }> = ({ id, mood, rect = { x: 0, y: 0, w: 1920, h: 1080 }, children }) => {
  const s = BASE[mood].saturation;
  if (Math.abs(s - 1) < 0.02) return <>{children}</>;
  const fid = `allf-sat-${id}`;
  return (
    <g>
      <defs>
        <filter id={fid} filterUnits="userSpaceOnUse" x={rect.x} y={rect.y} width={rect.w} height={rect.h} colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values={String(s)} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </g>
  );
};

// ---------------------------------------------------------------- baked fallback
const hexToRgb = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;

/** Same maths as feColorMatrix type="saturate" (Rec.709 luma), for baking a mood into palettes. */
export const desaturateHex = (hex: string, saturation: number): string => {
  if (!/^#?[0-9a-f]{6}$/i.test(hex)) return hex;
  const [r, g, b] = hexToRgb(hex);
  const s = saturation;
  const R = (0.213 + 0.787 * s) * r + (0.715 - 0.715 * s) * g + (0.072 - 0.072 * s) * b;
  const G = (0.213 - 0.213 * s) * r + (0.715 + 0.285 * s) * g + (0.072 - 0.072 * s) * b;
  const B = (0.213 - 0.213 * s) * r + (0.715 - 0.715 * s) * g + (0.072 + 0.928 * s) * b;
  return rgbToHex(R, G, B);
};

export const moodSaturation = (mood: Mood) => BASE[mood].saturation;

/** Bake a mood's saturation into a character appearance (colours + stroke), for the no-filter fallback. */
export function gradeAppearance<T extends Pick<CharacterAppearance, 'colors' | 'strokeColor'>>(app: T, mood: Mood): T {
  const s = BASE[mood].saturation;
  if (Math.abs(s - 1) < 0.02) return app;
  const colors = Object.fromEntries(Object.entries(app.colors).map(([k, v]) => [k, typeof v === 'string' ? desaturateHex(v, s) : v])) as T['colors'];
  return { ...app, colors, strokeColor: desaturateHex(app.strokeColor, s) };
}

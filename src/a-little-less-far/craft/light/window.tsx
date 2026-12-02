/**
 * craft/light/window — a window is a SECOND light source (cool city / moon light vs the warm lamp).
 *  - WindowLightPatch: the window's shape (panes + mullion shadow bars) thrown onto a floor or wall,
 *    skewed by an affine `transform`, soft-edged (one blurred layer), brightest at the end nearest the glass;
 *    `occluder` (drawn black, window coordinates) cuts grille / curtain shadows out of it.
 *  - GlassReflections: one diagonal sheen on the glass + faint reflected glows (e.g. the room's lamp).
 * Declare the window in <LightProvider lights={[{ kind: 'window', … }]}> so characters and props pick up
 * its cool fill.
 */
import React from 'react';
import type { Rect } from '../../core/cameraContext';

export interface WindowLightPatchProps {
  id: string;
  /** The window opening in world coordinates (before `transform`). */
  window: Rect;
  cols?: number;
  rows?: number;
  /** Mullion / frame bar thickness in window px (becomes the shadow bars). */
  bar?: number;
  color?: string;
  /** Peak opacity of the patch (screen-blended). */
  intensity?: number;
  /** Affine SVG transform that throws the window onto the floor / wall (`matrix(a b c d e f)`). */
  transform: string;
  /** Which window edge is nearest the glass on the receiving surface (brightest): 'bottom' (floor) | 'left' | 'right' | 'top'. */
  brightEdge?: 'bottom' | 'top' | 'left' | 'right';
  /** Edge softness: Gaussian std in screen px (≤ 6; counts as one blurred layer). 0 = hard. */
  soften?: number;
  /** Extra shadow casters in WINDOW coordinates (a security grille, a curtain edge): cut out of the patch. */
  occluder?: React.ReactNode;
}

export const WindowLightPatch: React.FC<WindowLightPatchProps> = ({ id, window: w, cols = 2, rows = 2, bar = 12, color = '#6C8EBF', intensity = 0.35, transform, brightEdge = 'bottom', soften = 5, occluder }) => {
  const gid = `allf-winpatch-g-${id}`;
  const fid = `allf-winpatch-f-${id}`;
  const pw = (w.w - bar * (cols + 1)) / cols;
  const ph = (w.h - bar * (rows + 1)) / rows;
  const panes: Rect[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) panes.push({ x: w.x + bar + c * (pw + bar), y: w.y + bar + r * (ph + bar), w: pw, h: ph });
  const g =
    brightEdge === 'bottom'
      ? { x1: 0, y1: w.y + w.h, x2: 0, y2: w.y }
      : brightEdge === 'top'
        ? { x1: 0, y1: w.y, x2: 0, y2: w.y + w.h }
        : brightEdge === 'left'
          ? { x1: w.x, y1: 0, x2: w.x + w.w, y2: 0 }
          : { x1: w.x + w.w, y1: 0, x2: w.x, y2: 0 };
  const s = Math.max(0, Math.min(6, soften));
  return (
    <g data-part="window-light-patch" style={{ mixBlendMode: 'screen' }}>
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" {...g}>
          <stop offset={0} stopColor={color} stopOpacity={intensity} />
          <stop offset={1} stopColor={color} stopOpacity={intensity * 0.35} />
        </linearGradient>
        {occluder && (
          <mask id={`${fid}-occ`} maskUnits="userSpaceOnUse" x={w.x - w.w} y={w.y - w.h} width={w.w * 3} height={w.h * 3}>
            <rect x={w.x - w.w} y={w.y - w.h} width={w.w * 3} height={w.h * 3} fill="#FFFFFF" />
            <g style={{ color: '#000000' }}>{occluder}</g>
          </mask>
        )}
        {s > 0 && (
          <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={s} />
          </filter>
        )}
      </defs>
      <g filter={s > 0 ? `url(#${fid})` : undefined}>
        <g transform={transform} mask={occluder ? `url(#${fid}-occ)` : undefined}>
          {panes.map((p, i) => (
            <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} fill={`url(#${gid})`} />
          ))}
        </g>
      </g>
    </g>
  );
};

export interface GlassReflectionsProps {
  id: string;
  /** Glass area (clip). */
  rect: Rect;
  /** Diagonal sheen: angle in degrees from vertical, centre along the glass (0..1), width px, opacity. */
  sheen?: { angle?: number; at?: number; width?: number; opacity?: number };
  /** Faint reflected glows (the room's lamp in the glass). */
  glows?: Array<{ x: number; y: number; r: number; color: string; opacity: number }>;
}

export const GlassReflections: React.FC<GlassReflectionsProps> = ({ id, rect, sheen = {}, glows = [] }) => {
  const cid = `allf-glass-clip-${id}`;
  const sid = `allf-glass-sheen-${id}`;
  const { angle = 28, at = 0.38, width = 90, opacity = 0.07 } = sheen;
  const cx = rect.x + rect.w * at;
  const cy = rect.y + rect.h / 2;
  const L = Math.hypot(rect.w, rect.h);
  return (
    <g data-part="glass-reflections" style={{ mixBlendMode: 'screen' }} pointerEvents="none">
      <defs>
        <clipPath id={cid}>
          <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} />
        </clipPath>
        <linearGradient id={sid} x1="0" x2="1" y1="0" y2="0">
          <stop offset={0} stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset={0.35} stopColor="#FFFFFF" stopOpacity={opacity} />
          <stop offset={0.5} stopColor="#FFFFFF" stopOpacity={opacity * 1.4} />
          <stop offset={0.62} stopColor="#FFFFFF" stopOpacity={opacity * 0.6} />
          <stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
        {glows.map((g, i) => (
          <radialGradient key={i} id={`${sid}-glow-${i}`}>
            <stop offset={0} stopColor={g.color} stopOpacity={g.opacity} />
            <stop offset={0.5} stopColor={g.color} stopOpacity={g.opacity * 0.35} />
            <stop offset={1} stopColor={g.color} stopOpacity={0} />
          </radialGradient>
        ))}
      </defs>
      <g clipPath={`url(#${cid})`}>
        <rect x={cx - width / 2} y={cy - L / 2} width={width} height={L} fill={`url(#${sid})`} transform={`rotate(${angle} ${cx} ${cy})`} />
        <rect x={cx + width * 0.9} y={cy - L / 2} width={width * 0.25} height={L} fill={`url(#${sid})`} opacity={0.6} transform={`rotate(${angle} ${cx} ${cy})`} />
        {glows.map((g, i) => (
          <circle key={i} cx={g.x} cy={g.y} r={g.r} fill={`url(#${sid}-glow-${i})`} />
        ))}
      </g>
    </g>
  );
};

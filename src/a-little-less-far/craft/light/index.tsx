/**
 * craft/light — MOTIVATED LIGHT. Every set declares its light sources (lamp, window, phone screen,
 * neon, fluorescent tube, candle). Light has colour, falloff and a source you can point to.
 * Glows are radial gradients with mix-blend-mode screen (no blur filters).
 *
 * Ambient, light registry and colour maths: ./context. Form shading for characters (CharacterShade,
 * RimLight, screenLights) and set objects (Lit): ./shading. Window light: ./window.
 * CharacterTint (a flat ambient multiply) stays for quick tests; finished shots use CharacterShade.
 */
import React, { useContext } from 'react';
import { useCurrentFrame } from 'remotion';
import type { Rect } from '../../core/cameraContext';
import { useLifeMotion } from '../life/LifeContext';
import { FLICKER_PERIOD, flicker, type FlickerProfile } from '../life/motion';
import { rand, randRange } from '../random';
import { LightCtx, hexRgb, type LightKind } from './context';
import { padRect } from './shading';

export * from './context';
export * from './shading';
export * from './window';
export * from './occlusion';

// ------------------------------------------------------------------ LightSource
export interface LightSourceProps {
  id: string;
  kind: LightKind;
  x: number;
  y: number;
  color: string;
  intensity: number;
  radius: number;
  flicker?: FlickerProfile;
  /** Extra multiplicative boost (e.g. 1 + 0.06 · pulse on chorus downbeats). */
  boost?: number;
  /** Light pool on the floor/wall below the source. */
  pool?: { x?: number; y: number; rx: number; ry: number; skewX?: number; opacity?: number };
  /** Hot core radius (the bulb / tube itself). */
  core?: number;
}

export const LightSource: React.FC<LightSourceProps> = ({ id, kind, x, y, color, intensity, radius, flicker: fp = 'steady', boost = 1, pool, core }) => {
  const frame = useCurrentFrame();
  const reg = useContext(LightCtx);
  const f = flicker(fp, frame, id);
  const I = Math.max(0, intensity * f * boost);
  if (reg) reg.lights.set(id, { id, kind, x, y, color, intensity: I, radius });
  const visibleFlicker = fp === 'candle' || fp === 'neon' || fp === 'standbyLed';
  useLifeMotion(`light:${id}`, FLICKER_PERIOD[fp], { x: x - radius, y: y - radius, w: radius * 2, h: radius * 2 }, visibleFlicker);
  const gid = `allf-light-${id}`;
  const pid = `allf-pool-${id}`;
  return (
    <g data-part={`light-${kind}`} style={{ mixBlendMode: 'screen' }}>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0" stopColor={color} stopOpacity={Math.min(1, 0.85 * I)} />
          <stop offset="0.25" stopColor={color} stopOpacity={Math.min(1, 0.42 * I)} />
          <stop offset="0.6" stopColor={color} stopOpacity={Math.min(1, 0.12 * I)} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
        {pool && (
          <radialGradient id={pid}>
            <stop offset="0" stopColor={color} stopOpacity={Math.min(1, (pool.opacity ?? 0.55) * I)} />
            <stop offset="1" stopColor={color} stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      {pool && (
        <ellipse
          cx={0}
          cy={0}
          rx={pool.rx}
          ry={pool.ry}
          fill={`url(#${pid})`}
          transform={`translate(${pool.x ?? x}, ${pool.y}) skewX(${pool.skewX ?? 0})`}
        />
      )}
      <circle cx={x} cy={y} r={radius} fill={`url(#${gid})`} />
      {core ? <circle cx={x} cy={y} r={core} fill="#FFFFFF" opacity={Math.min(1, 0.7 * I)} /> : null}
    </g>
  );
};

// ------------------------------------------------------------------ LightCone (god rays)
export interface LightConeProps {
  id: string;
  /** Source point (window top / lamp shade). */
  apex: { x: number; y: number };
  /** Half width at the apex. */
  apexHalf: number;
  /** Bottom edge of the cone. */
  base: { y: number; x0: number; x1: number };
  color: string;
  intensity?: number;
  /** Slow 1–2 % opacity breathing period (frames). */
  breathPeriod?: number;
  /** Rendered inside the cone (e.g. <DustMotes/>). */
  children?: React.ReactNode;
}

export const LightCone: React.FC<LightConeProps> = ({ id, apex, apexHalf, base, color, intensity = 0.16, breathPeriod = 131, children }) => {
  const frame = useCurrentFrame();
  const breath = 1 + 0.015 * Math.sin((frame / breathPeriod) * Math.PI * 2);
  const gid = `allf-cone-${id}`;
  const cid = `allf-cone-clip-${id}`;
  const outer = `M ${apex.x - apexHalf} ${apex.y} L ${apex.x + apexHalf} ${apex.y} L ${base.x1} ${base.y} L ${base.x0} ${base.y} Z`;
  const ray = (k: number, w: number) => {
    const cx0 = apex.x + (k - 0.5) * apexHalf * 1.2;
    const bx = base.x0 + (base.x1 - base.x0) * k;
    const bw = (base.x1 - base.x0) * w;
    return `M ${cx0 - apexHalf * 0.3} ${apex.y} L ${cx0 + apexHalf * 0.3} ${apex.y} L ${bx + bw / 2} ${base.y} L ${bx - bw / 2} ${base.y} Z`;
  };
  return (
    <g data-part="light-cone">
      <defs>
        <linearGradient id={gid} x1={apex.x} y1={apex.y} x2={apex.x} y2={base.y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={intensity * breath} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <clipPath id={cid}>
          <path d={outer} />
        </clipPath>
      </defs>
      <g style={{ mixBlendMode: 'screen' }}>
        <path d={outer} fill={`url(#${gid})`} opacity={0.7} />
        <path d={ray(0.3, 0.22)} fill={`url(#${gid})`} opacity={0.55} />
        <path d={ray(0.62, 0.3)} fill={`url(#${gid})`} opacity={0.45} />
        <path d={ray(0.82, 0.16)} fill={`url(#${gid})`} opacity={0.4} />
      </g>
      {children && <g clipPath={`url(#${cid})`}>{children}</g>}
    </g>
  );
};

// ------------------------------------------------------------------ character filters
/**
 * Multiplies a character by the ambient light colour at 8–20 % so they sit IN the scene
 * (cool blue at night in HuyRoom, warm in MaiApartment, green-white under fluorescent tubes).
 */
export const CharacterTint: React.FC<{ appearanceId: string; bbox: Rect; color: string; amount?: number; children: React.ReactNode }> = ({ appearanceId, bbox, color, amount = 0.14, children }) => {
  const [r, g, b] = hexRgb(color);
  const k = (c: number) => (1 - amount + amount * c).toFixed(4);
  const reg = padRect(bbox);
  const fid = `allf-tint-${appearanceId}`;
  return (
    <g>
      <defs>
        <filter id={fid} filterUnits="userSpaceOnUse" x={reg.x} y={reg.y} width={reg.w} height={reg.h} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${k(r)} 0 0 0 0  0 ${k(g)} 0 0 0  0 0 ${k(b)} 0 0  0 0 0 1 0`} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </g>
  );
};

// ------------------------------------------------------------------ shadows
/** Soft dark ellipse under feet, a seat or elbows (multiply, 25–40 %). Always on. */
export const ContactShadow: React.FC<{ id: string; x: number; y: number; rx: number; ry?: number; opacity?: number; color?: string }> = ({ id, x, y, rx, ry, opacity = 0.32, color = '#1A1410' }) => {
  const gid = `allf-contact-${id}`;
  return (
    <g style={{ mixBlendMode: 'multiply' }}>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0" stopColor={color} stopOpacity={opacity} />
          <stop offset="0.7" stopColor={color} stopOpacity={opacity * 0.45} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx * 0.18} fill={`url(#${gid})`} />
    </g>
  );
};

/** Skewed silhouette shadow of a set prop from the main light (precomputed path in prop coords). */
export const CastShadow: React.FC<{ d: string; base: { x: number; y: number }; skewX: number; scaleY?: number; opacity?: number; color?: string }> = ({ d, base, skewX, scaleY = 0.45, opacity = 0.22, color = '#1A1410' }) => (
  <g style={{ mixBlendMode: 'multiply' }} transform={`translate(${base.x}, ${base.y}) skewX(${skewX}) scale(1, ${scaleY})`} opacity={opacity}>
    <path d={d} fill={color} />
  </g>
);

// ------------------------------------------------------------------ TrafficSweep
/**
 * Headlights sweeping across a ceiling/wall at night: seeded events every 4–11 s, each a soft skewed band
 * that crosses `rect` in ~2.6 s with a slow ease; warm or cool. `firstAt` pins the first sweep (seconds); `exclude` cuts out windows. Registers as life only while a sweep is on.
 */
export const TrafficSweep: React.FC<{ id: string; rect: Rect; fps?: number; opacity?: number; firstAt?: number; band?: number; exclude?: Rect[] }> = ({ id, rect, fps = 30, opacity = 0.28, firstAt, band = 0.22, exclude = [] }) => {
  const frame = useCurrentFrame();
  const dur = Math.round(2.6 * fps);
  // firstAt (seconds): pin the first sweep so a short shot is guaranteed to show one
  let at = Math.round((firstAt ?? randRange(0.5, 3, 'sweep', id, 'first')) * fps);
  let i = 0;
  let active: { start: number; i: number } | null = null;
  while (at <= frame) {
    if (frame - at < dur) active = { start: at, i };
    i++;
    at += Math.round(randRange(4, 11, 'sweep', id, 'gap', i) * fps);
  }
  useLifeMotion(`sweep:${id}`, 0, rect, Boolean(active));
  if (!active) return null;
  const t = (frame - active.start) / dur;
  const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const ltr = rand('sweep', id, 'dir', active.i) < 0.5;
  const warm = rand('sweep', id, 'warm', active.i) < 0.55;
  const color = warm ? '#FFD9A0' : '#CFE3FF';
  const bandW = rect.w * band;
  const x = ltr ? rect.x - bandW + (rect.w + bandW * 2) * e : rect.x + rect.w + bandW - (rect.w + bandW * 2) * e;
  const fade = Math.sin(t * Math.PI);
  const cid = `allf-sweep-clip-${id}`;
  const gid = `allf-sweep-grad-${id}`;
  return (
    <g style={{ mixBlendMode: 'screen' }} data-part="traffic-sweep">
      <defs>
        <clipPath id={cid}>
          {/* the sweep lands on walls / ceiling only: window glass and other `exclude` rects are cut out */}
          <path clipRule="evenodd" d={[rect, ...exclude].map((r) => `M ${r.x} ${r.y} h ${r.w} v ${r.h} h ${-r.w} Z`).join(' ')} />
        </clipPath>
        <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={color} stopOpacity={0} />
          <stop offset="0.5" stopColor={color} stopOpacity={opacity * fade} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${cid})`}>
        <polygon
          points={`${x},${rect.y} ${x + bandW},${rect.y} ${x + bandW * (ltr ? 1.6 : 0.4)},${rect.y + rect.h} ${x - bandW * (ltr ? -0.6 : 0.6)},${rect.y + rect.h}`}
          fill={`url(#${gid})`}
        />
      </g>
    </g>
  );
};

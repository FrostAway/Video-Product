/**
 * craft/light/context — the light registry of one set, plus the set's AMBIENT light and the colour maths
 * every lit thing (characters, props, set objects) shares.
 *
 * Model (Phase 3b): what you see = painted colour × irradiance.
 *  - irradiance = ambient (hue × level) + Σ lights · clamped inverse-square falloff, times a per-object exposure.
 *  - Screens (phones) are LOCAL lights: they never become the key light of a character or object.
 */
import React, { createContext, useContext, useMemo } from 'react';
import { useCurrentFrame } from 'remotion';

export type LightKind = 'lamp' | 'window' | 'screen' | 'monitor' | 'neon' | 'fluorescent' | 'candle';

export interface LightInfo {
  id: string;
  kind: LightKind;
  x: number;
  y: number;
  color: string;
  /** Effective intensity this frame (after flicker / beat). */
  intensity: number;
  /** Glow radius; also the falloff radius (irradiance is halved at this distance). */
  radius: number;
}

/** The set's ambient light: `color` is the hue of unlit surfaces, `level` their brightness (0..1). */
export interface Ambient {
  color: string;
  level: number;
}

export const DEFAULT_AMBIENT: Ambient = { color: '#FFFFFF', level: 1 };

class LightRegistry {
  lights = new Map<string, LightInfo>();
  constructor(public ambient: Ambient, statics: LightInfo[]) {
    for (const l of statics) this.lights.set(l.id, l);
  }
}
export const LightCtx = createContext<LightRegistry | null>(null);

/**
 * Wrap a set. `ambient` is the set's ambient colour + level. `lights` pre-declares the set's lights (static
 * values) so set objects drawn BEFORE their <LightSource> can still be lit; a <LightSource> with the same id
 * overwrites the entry with this frame's flicker / beat intensity. Characters read the registry, so render
 * <LightSource>s before characters.
 */
export const LightProvider: React.FC<{ ambient?: Ambient; lights?: LightInfo[]; children: React.ReactNode }> = ({ ambient = DEFAULT_AMBIENT, lights = [], children }) => {
  const frame = useCurrentFrame();
  // a fresh registry per frame
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reg = useMemo(() => new LightRegistry(ambient, lights), [frame]);
  return <LightCtx.Provider value={reg}>{children}</LightCtx.Provider>;
};

export const useLights = (): LightInfo[] => [...(useContext(LightCtx)?.lights.values() ?? [])];
export const useAmbient = (): Ambient => useContext(LightCtx)?.ambient ?? DEFAULT_AMBIENT;

/** Clamped inverse-square falloff: 1 at the source, 0.5 at `radius`, ~ (r/d)² far away. */
export const falloff = (d: number, radius: number) => 1 / (1 + (d * d) / (radius * radius));

/** The light that contributes most at (x, y). Screens are local lights and never qualify as a key light. */
export const strongestLight = (lights: LightInfo[], x: number, y: number, includeScreens = false): LightInfo | null => {
  let best: LightInfo | null = null;
  let score = -1;
  for (const l of lights) {
    if (!includeScreens && l.kind === 'screen') continue;
    const s = l.intensity * falloff(Math.hypot(l.x - x, l.y - y), l.radius);
    if (s > score) {
      score = s;
      best = l;
    }
  }
  return best;
};

// ------------------------------------------------------------------ colour maths
export type RGB = [number, number, number];

export const hexRgb = (hex: string): RGB => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const rgbCss = (c: RGB): string => `rgb(${c.map((v) => Math.round(clamp01(v) * 255)).join(',')})`;
export const mixRgb = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const scaleRgb = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
export const addRgb = (a: RGB, b: RGB): RGB => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const luminance = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
/** Hue of a colour with its brightest channel normalised to 1 (so a dark navy ambient still tints, not darkens). */
export const hueOf = (hex: string): RGB => {
  const c = hexRgb(hex);
  const m = Math.max(1e-3, ...c);
  return scaleRgb(c, 1 / m);
};
/** Light colour pushed toward white (rim lights: 20 %). */
export const towardWhite = (hex: string, t: number): string => rgbCss(mixRgb(hexRgb(hex), [1, 1, 1], t));

/** Ambient irradiance (hue × level). */
export const ambientRgb = (a: Ambient): RGB => scaleRgb(hueOf(a.color), a.level);

/** Contribution of one light at (x, y). */
export const lightAt = (l: LightInfo, x: number, y: number): RGB => scaleRgb(hexRgb(l.color), l.intensity * falloff(Math.hypot(l.x - x, l.y - y), l.radius));

/** Total irradiance at (x, y): ambient + all non-screen lights. */
export const irradianceAt = (lights: LightInfo[], ambient: Ambient, x: number, y: number): RGB =>
  lights.filter((l) => l.kind !== 'screen').reduce<RGB>((acc, l) => addRgb(acc, lightAt(l, x, y)), ambientRgb(ambient));

/**
 * Exposure for something standing at (x, y): the luminance of the light that actually reaches it, clamped.
 * Night-interior rule: no part of a character may be brighter than the brightest light pool near them —
 * this keeps their brightest painted colour (white shoes, a shirt) under the light level of the place.
 */
export const autoExposure = (lights: LightInfo[], ambient: Ambient, x: number, y: number, min = 0.3, max = 1): number =>
  Math.max(min, Math.min(max, luminance(irradianceAt(lights, ambient, x, y))));

/** Unit vector from (x, y) toward a light. */
export const toward = (from: { x: number; y: number }, to: { x: number; y: number }) => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.max(1e-3, Math.hypot(dx, dy));
  return { x: dx / len, y: dy / len, d: len };
};

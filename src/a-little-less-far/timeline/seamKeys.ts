/**
 * Seam keyframes for every split shot.
 *
 * Keys use `t` = normalized position inside the shot (0 = first frame, 1 = last frame),
 * so re-timing a shot in timeline.ts never breaks its seam animation.
 * Full-frame shots have no seam (seamAt returns null).
 *
 * Story arc of the seam:
 * - Act 1: steady, warm-white glow, closed.
 * - Act 2: hairline crack appears and grows; the halves start to drift apart.
 * - Act 3: widest gap, dimmest glow, deep crack; the rebuild shot starts closing it.
 * - Act 4: gap closes and the glow blooms; from shot 36 the seam is gone (full frame).
 */
import { interpolate } from 'remotion';
import { SHOTS, shot } from './timeline';

export interface SeamState {
  /** Gap between the two halves, in px (0 = touching). */
  gap: number;
  /** Glow intensity 0..1. */
  glow: number;
  /** Crack amount 0..1 (0 = clean line, 1 = fully cracked). */
  crack: number;
  /** Tilt of the seam in degrees (+ = top leans frame-right). */
  tilt: number;
}

export interface SeamKey extends SeamState {
  t: number;
}

const CALM: SeamState = { gap: 0, glow: 0.6, crack: 0, tilt: 0 };

const k = (t: number, s: Partial<SeamState>, base: SeamState = CALM): SeamKey => ({ t, ...base, ...s });

const SEAM_KEYS: Readonly<Record<number, readonly SeamKey[]>> = {
  // Act 1 — Routine
  1: [k(0, { glow: 0 }), k(1, { glow: 0.5 })],
  2: [k(0, { glow: 0.5 }), k(1, { glow: 0.6 })],
  4: [k(0, { glow: 1 }), k(0.3, { glow: 0.6 }), k(1, {})], // N1 flash
  12: [k(0, {}), k(1, { glow: 0.15 })], // break: seam dims
  17: [k(0, { glow: 0.4 }), k(1, { glow: 0.5, crack: 0.05 })],
  // Act 2 — Crack
  18: [k(0, { glow: 0.5, crack: 0.05 }), k(1, { glow: 0.45, crack: 0.15, gap: 2 })],
  20: [k(0, { glow: 0.45, crack: 0.15, gap: 2 }), k(1, { glow: 0.4, crack: 0.25, gap: 4 })],
  21: [k(0, { glow: 0.4, crack: 0.25, gap: 4 }), k(1, { glow: 0.35, crack: 0.35, gap: 6 })],
  22: [k(0, { glow: 0.35, crack: 0.35, gap: 6 }), k(1, { glow: 0.3, crack: 0.45, gap: 9, tilt: -1 })],
  23: [k(0, { glow: 0.3, crack: 0.45, gap: 9, tilt: -1 }), k(1, { glow: 0.25, crack: 0.6, gap: 12, tilt: -2 })],
  // Act 3 — Bottom
  24: [k(0, { glow: 0.9, crack: 1, gap: 16, tilt: -2 }), k(0.5, { glow: 0.3, crack: 1, gap: 24 }), k(1, { glow: 0.3, crack: 0.5, gap: 24 })], // N3: cracks, text heals
  25: [k(0, { glow: 0.3, crack: 0.5, gap: 24 }), k(1, { glow: 0.25, crack: 0.6, gap: 32 })],
  26: [k(0, { glow: 0.25, crack: 0.6, gap: 32 }), k(1, { glow: 0.2, crack: 0.65, gap: 38 })],
  27: [k(0, { glow: 0.2, crack: 0.65, gap: 38 }), k(1, { glow: 0.2, crack: 0.7, gap: 40 })],
  28: [k(0, { glow: 0.2, crack: 0.7, gap: 40 }), k(1, { glow: 0.3, crack: 0.7, gap: 40 })],
  29: [k(0, { glow: 0.2, crack: 0.7, gap: 44 }), k(1, { glow: 0.12, crack: 0.75, gap: 56 })],
  30: [k(0, { glow: 0.12, crack: 0.75, gap: 56 }), k(1, { glow: 0.1, crack: 0.8, gap: 60 })],
  31: [k(0, { glow: 0.08, crack: 0.8, gap: 60 }), k(1, { glow: 0.05, crack: 0.8, gap: 60 })],
  32: [k(0, { glow: 0.05, crack: 0.8, gap: 60 }), k(1, { glow: 0.1, crack: 0.75, gap: 58 })],
  33: [k(0, { glow: 0.1, crack: 0.75, gap: 58 }), k(1, { glow: 0.5, crack: 0.3, gap: 20 })], // rebuild
  // Act 4 — Reunion
  34: [k(0, { glow: 0.6, crack: 0.25, gap: 18 }), k(1, { glow: 0.8, crack: 0.1, gap: 6 })],
  35: [k(0, { glow: 1, crack: 0.1, gap: 6 }), k(1, { glow: 1, crack: 0, gap: 0 })], // peakA → bloom into shot 36
};

const DEFAULT_KEYS: readonly SeamKey[] = [k(0, {}), k(1, {})];

export const seamKeysFor = (n: number): readonly SeamKey[] | null => {
  if (shot(n).layout === 'full') return null;
  return SEAM_KEYS[n] ?? DEFAULT_KEYS;
};

/** Seam state for shot `n` at shot-local frame `localFrame`, or null for full-frame shots. */
export const seamAt = (n: number, localFrame: number): SeamState | null => {
  const keys = seamKeysFor(n);
  if (!keys) return null;
  const s = shot(n);
  const t = s.durationInFrames <= 1 ? 0 : localFrame / (s.durationInFrames - 1);
  const ts = keys.map((key) => key.t);
  const opts = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const field = (f: keyof SeamState) =>
    keys.length === 1 ? keys[0][f] : interpolate(t, ts, keys.map((key) => key[f]), opts);
  return { gap: field('gap'), glow: field('glow'), crack: field('crack'), tilt: field('tilt') };
};

export const validateSeamKeys = (): void => {
  const errors: string[] = [];
  for (const [nStr, keys] of Object.entries(SEAM_KEYS)) {
    const n = Number(nStr);
    if (!SHOTS[n - 1]) errors.push(`seam keys for unknown shot ${n}`);
    else if (shot(n).layout === 'full') errors.push(`seam keys for full-frame shot ${n}`);
    keys.forEach((key, i) => {
      if (key.t < 0 || key.t > 1) errors.push(`shot ${n} key ${i}: t=${key.t} outside 0..1`);
      if (i > 0 && key.t <= keys[i - 1].t) errors.push(`shot ${n} key ${i}: t must increase`);
    });
  }
  if (errors.length > 0) throw new Error(`[seamKeys] invalid:\n- ${errors.join('\n- ')}`);
};

validateSeamKeys();

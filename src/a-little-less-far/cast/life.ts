/**
 * IDLE LIFE layer: applied to every character on every frame unless disabled, so nobody ever
 * freezes. Everything is deterministic (seeded per character via craft/random).
 *
 * - Breathing: squashY 1 ± 0.008 at 0.22–0.28 Hz (slower asleep, faster + hitch when crying).
 * - Weight shift: bodyLean ± 1.2°, period 7–11 s.
 * - Head micro-motion: headTilt ± 1° drift, period 5–8 s.
 * - Eyes: saccades every 1.2–3.5 s (jump, settle in 3 frames) around a gaze target.
 * - Blinks: irregular, every 2–6 s, 5–7 frames long, occasional double blink; suppressed when the
 *   emotion already closes the eyes. Replaces the kit's fixed 90-frame auto-blink.
 * - Hair / scarf / belt sway from the shared wind(frame, setId).
 * Every channel has an intensity knob.
 */
import { EMOTION_PRESETS } from '@pinla/character-kit/presets/emotions';
import type { CharacterPerformance } from '@pinla/character-kit/types';
import { wind } from '../craft/life/wind';
import { rand, randRange, smoothNoise } from '../craft/random';

export type LifeState = 'awake' | 'asleep' | 'crying';

export interface LifeOptions {
  /** Stable per-character seed, e.g. 'huy' or 'mai'. */
  seed: string;
  /** Master intensity (0 = still, 1 = default, >1 = agitated). */
  intensity?: number;
  breathing?: number;
  weight?: number;
  head?: number;
  eyes?: number;
  blinks?: number;
  sway?: number;
  /** Gaze target in kit eye units (−1..1; +x = frame-right in front view, +y = down). */
  gaze?: { x: number; y: number };
  state?: LifeState;
  /** Wind source for hair/scarf/belt (defaults to a calm indoor draught). */
  setId?: string;
  windStrength?: number;
}

const SACCADE_SETTLE = 3;

/** Deterministic event schedule: returns the start frame of the event active at `frame` (or −1) and its index. */
const lastEventBefore = (frame: number, fps: number, seed: string, channel: string, minS: number, maxS: number) => {
  let t = randRange(0, maxS * fps, seed, channel, 'start');
  let i = 0;
  let last = -1;
  let lastI = -1;
  // ≤ frame / (minS·fps) iterations; cheap for a 3-minute film.
  while (t <= frame) {
    last = t;
    lastI = i;
    i++;
    t += randRange(minS * fps, maxS * fps, seed, channel, i);
  }
  return { start: last, index: lastI, next: t };
};

const blinkShape = (f: number, len: number) => (f >= 0 && f < len ? Math.sin((f / len) * Math.PI) : 0);

export function applyLife(perf: CharacterPerformance, frame: number, fps: number, opts: LifeOptions): CharacterPerformance {
  const k = opts.intensity ?? 1;
  if (k <= 0) return perf;
  const { seed } = opts;
  const state = opts.state ?? 'awake';
  const sec = frame / fps;

  // --- breathing
  const breathHz = randRange(0.22, 0.28, seed, 'breath-hz') * (state === 'asleep' ? 0.7 : state === 'crying' ? 1.6 : 1);
  const breathAmp = 0.008 * (state === 'asleep' ? 1.3 : 1) * (opts.breathing ?? 1) * k;
  let breath = Math.sin(sec * Math.PI * 2 * breathHz + rand(seed, 'breath-ph') * 6.28);
  if (state === 'crying') breath += 0.6 * Math.max(0, Math.sin(sec * Math.PI * 2 * breathHz * 3.1)) ** 4; // sob hitch
  const squashY = perf.squashY * (1 + breath * breathAmp);

  // --- weight shift & head drift
  const weightPeriod = randRange(7, 11, seed, 'weight-p');
  const headPeriod = randRange(5, 8, seed, 'head-p');
  const bodyLean = perf.bodyLean + smoothNoise(sec / weightPeriod, seed, 'weight') * 1.2 * (opts.weight ?? 1) * k;
  const headTilt = perf.headTilt + smoothNoise(sec / headPeriod, seed, 'head') * 1.0 * (opts.head ?? 1) * k;

  // --- eyes (saccades around the gaze target)
  const gaze = opts.gaze ?? { x: perf.eyeLookX ?? 0, y: perf.eyeLookY ?? 0 };
  const eyesK = (opts.eyes ?? 1) * k;
  let eyeLookX = gaze.x;
  let eyeLookY = gaze.y;
  if (eyesK > 0 && state !== 'asleep') {
    const sac = lastEventBefore(frame, fps, seed, 'saccade', 1.2, 3.5);
    const off = (i: number) => ({ x: (rand(seed, 'sx', i) * 2 - 1) * 0.18 * eyesK, y: (rand(seed, 'sy', i) * 2 - 1) * 0.12 * eyesK });
    const cur = sac.index >= 0 ? off(sac.index) : { x: 0, y: 0 };
    const prev = sac.index >= 1 ? off(sac.index - 1) : { x: 0, y: 0 };
    const p = sac.start < 0 ? 1 : Math.min(1, (frame - sac.start) / SACCADE_SETTLE);
    const ease = 1 - (1 - p) ** 3;
    eyeLookX = gaze.x + prev.x + (cur.x - prev.x) * ease;
    eyeLookY = gaze.y + prev.y + (cur.y - prev.y) * ease;
  }

  // --- blinks
  const preset = EMOTION_PRESETS[perf.emotion];
  const emotionClosed = (preset.defaultBlink ?? 0) >= 0.9 || state === 'asleep';
  let blink = 0;
  if (!emotionClosed && (opts.blinks ?? 1) * k > 0) {
    const ev = lastEventBefore(frame, fps, seed, 'blink', 2, 6);
    if (ev.start >= 0) {
      const len = Math.round(randRange(5, 7, seed, 'blink-len', ev.index));
      const f = frame - ev.start;
      blink = blinkShape(f, len);
      if (rand(seed, 'blink-double', ev.index) < 0.15) blink = Math.max(blink, blinkShape(f - len - 2, len));
    }
  }
  const blinkOverride = Math.max(perf.blinkOverride ?? 0, preset.defaultBlink ?? 0, emotionClosed ? 1 : 0, blink);

  // --- secondary motion from the shared wind
  const swayK = (opts.sway ?? 1) * k;
  const setId = opts.setId ?? 'indoor-draught';
  const ws = opts.windStrength ?? 0.35;
  const sec2 = perf.secondary ?? {};
  const secondary = {
    ...sec2,
    hairSway: (sec2.hairSway ?? 0) + wind(frame, setId, { fps, strength: ws, lagSeconds: rand(seed, 'lag-h') * 0.4 }) * swayK + headTilt * 0.02,
    scarfSway: (sec2.scarfSway ?? 0) + wind(frame, setId, { fps, strength: ws, lagSeconds: 0.25 + rand(seed, 'lag-s') * 0.3 }) * swayK,
    beltSway: (sec2.beltSway ?? 0) + wind(frame, setId, { fps, strength: ws * 0.8, lagSeconds: 0.5 }) * swayK + bodyLean * 0.03,
  };

  return {
    ...perf,
    squashY,
    bodyLean,
    headTilt,
    eyeLookX,
    eyeLookY,
    blinkOverride,
    secondary,
  };
}

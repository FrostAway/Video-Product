/**
 * Shared, in-world wind for a set: one gust function per setId drives hair, scarf tails, trench belt,
 * curtains, hanging props, steam and rain angle, so everything moves together like real air.
 *
 * wind(frame, setId) → −1..1 = base breeze (slow seeded noise) + seeded gusts every 6–15 s
 * (fast attack ~0.4 s, slow release ~1.6 s) + light flutter. Indoor sets pass a small `strength`.
 */
import { rand, randRange, smoothNoise } from '../random';

export interface WindOptions {
  fps?: number;
  /** 0..1 overall strength (default 1). */
  strength?: number;
  /** Phase offset in seconds, so two objects in the same set do not move in lock-step. */
  lagSeconds?: number;
}

/** Gust envelope (0..1) at time t seconds for a set. */
export const gust = (t: number, setId: string): number => {
  let at = randRange(1, 6, 'gust', setId, 'first');
  let i = 0;
  let g = 0;
  while (at <= t) {
    const age = t - at;
    const peak = randRange(0.5, 1, 'gust', setId, 'peak', i);
    if (age < 0.4) g = Math.max(g, peak * (age / 0.4));
    else if (age < 2) g = Math.max(g, peak * Math.exp(-(age - 0.4) / 0.6));
    i++;
    at += randRange(6, 15, 'gust', setId, 'gap', i);
  }
  return g;
};

export const wind = (frame: number, setId: string, opts: WindOptions = {}): number => {
  const { fps = 30, strength = 1, lagSeconds = 0 } = opts;
  const t = frame / fps - lagSeconds;
  const dir = rand('wind', setId, 'dir') < 0.5 ? -1 : 1;
  const breeze = smoothNoise(t / 4.7, 'wind', setId, 'breeze') * 0.35;
  const g = gust(t, setId) * dir;
  const flutter = Math.sin(t * Math.PI * 2 * 1.13 + breeze * 3) * (0.08 + Math.abs(g) * 0.25);
  return Math.max(-1, Math.min(1, (breeze + g * 0.75 + flutter) * strength));
};
